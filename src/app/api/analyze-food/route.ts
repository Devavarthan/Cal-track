import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { analyzeFoodImage } from "@/lib/gemini/food-analyzer";
import { searchFoods } from "@/lib/actions/foods";

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
const ALLOWED_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp"];

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Parse multipart form data
    const formData = await request.formData();
    const imageFile = formData.get("image") as File | null;

    if (!imageFile) {
      return NextResponse.json({ error: "No image provided" }, { status: 400 });
    }

    // Validate file
    if (!ALLOWED_TYPES.includes(imageFile.type)) {
      return NextResponse.json(
        { error: "Invalid file type. Please upload a JPEG, PNG, or WebP image." },
        { status: 400 }
      );
    }

    if (imageFile.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: "Image too large. Please upload an image smaller than 10MB." },
        { status: 400 }
      );
    }

    // Convert to base64 for Gemini
    const arrayBuffer = await imageFile.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const base64 = buffer.toString("base64");

    // Upload to Supabase Storage (private bucket)
    const fileName = `${user.id}/${Date.now()}-food.${imageFile.type.split("/")[1]}`;
    const { data: storageData, error: storageError } = await supabase.storage
      .from("food-images")
      .upload(fileName, buffer, {
        contentType: imageFile.type,
        upsert: false,
      });

    const storagePath = storageData?.path;
    if (storageError) {
      console.warn("[Scan] Storage upload failed (non-critical):", storageError.message);
    }

    // Create analysis record
    const { data: analysis, error: analysisError } = await supabase
      .from("ai_food_analyses")
      .insert({
        user_id: user.id,
        image_url: storagePath ? `food-images/${storagePath}` : "pending",
        storage_path: storagePath,
        status: "processing",
      })
      .select()
      .single();

    if (analysisError) {
      return NextResponse.json(
        { error: "Failed to create analysis record" },
        { status: 500 }
      );
    }

    // Call Gemini API
    let geminiResult;
    try {
      geminiResult = await analyzeFoodImage(base64, imageFile.type);
    } catch (geminiError) {
      // Update analysis to failed
      await supabase
        .from("ai_food_analyses")
        .update({
          status: "failed",
          error_message:
            geminiError instanceof Error ? geminiError.message : "Unknown error",
        })
        .eq("id", analysis.id);

      return NextResponse.json(
        {
          error:
            "Unable to analyze this image. Please try a clearer photo or search the food manually.",
        },
        { status: 422 }
      );
    }

    // For each detected food, try to match against our database
    const enrichedFoods = await Promise.all(
      geminiResult.detectedFoods.map(async (detected) => {
        // Try to find a matching food in our database
        const searchResult = await searchFoods({
          query: detected.foodName,
          page: 1,
          per_page: 3,
        });

        const matchedFood = searchResult.foods[0] ?? null;

        return {
          food_name: detected.foodName,
          local_name: detected.localName,
          estimated_portion: detected.estimatedPortion,
          portion_unit: detected.unit,
          estimated_calories: matchedFood
            ? Math.round(
                (matchedFood.calories / matchedFood.serving_size) *
                  detected.estimatedPortion
              )
            : detected.estimatedCalories,
          confidence: detected.confidence,
          matched_food_id: matchedFood?.id ?? null,
          matched_food: matchedFood,
          notes: detected.notes,
          user_confirmed: false,
        };
      })
    );

    // Save detected items
    if (enrichedFoods.length > 0) {
      await supabase.from("ai_detected_food_items").insert(
        enrichedFoods.map((item, idx) => ({
          analysis_id: analysis.id,
          food_name: item.food_name,
          local_name: item.local_name,
          estimated_portion: item.estimated_portion,
          portion_unit: item.portion_unit,
          estimated_calories: item.estimated_calories,
          confidence: item.confidence,
          matched_food_id: item.matched_food_id,
          user_confirmed: false,
          sort_order: idx,
        }))
      );
    }

    const totalCalories = enrichedFoods.reduce(
      (sum, f) => sum + f.estimated_calories,
      0
    );

    // Update analysis to completed
    await supabase
      .from("ai_food_analyses")
      .update({
        status: "completed",
        total_estimated_calories: totalCalories,
        overall_confidence: geminiResult.overallConfidence,
        analysis_notes: geminiResult.analysisNotes,
        raw_response: geminiResult as unknown as Record<string, unknown>,
      })
      .eq("id", analysis.id);

    return NextResponse.json({
      success: true,
      analysisId: analysis.id,
      detectedFoods: enrichedFoods,
      totalEstimatedCalories: Math.round(totalCalories),
      overallConfidence: geminiResult.overallConfidence,
      analysisNotes: geminiResult.analysisNotes,
    });
  } catch (error) {
    console.error("[Analyze Food] Unexpected error:", error);
    return NextResponse.json(
      { error: "An unexpected error occurred. Please try again." },
      { status: 500 }
    );
  }
}
