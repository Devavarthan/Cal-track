/**
 * KaloriQ — Gemini Food Analyzer
 * SERVER ONLY — never import in client components
 *
 * Uses Google Gemini Vision API to identify food items in images.
 */

import { GoogleGenAI } from "@google/genai";
import {
  FOOD_ANALYSIS_SYSTEM_PROMPT,
} from "./prompts";
import type { GeminiFoodAnalysisResponse, GeminiDetectedFood, ServingUnit } from "@/types";

// Initialize Gemini client — server-side only
function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured");
  }
  return new GoogleGenAI({ apiKey });
}

// Valid serving units we accept from Gemini
const VALID_UNITS: ServingUnit[] = [
  "g", "ml", "piece", "idli", "dosa", "chapati", "roti",
  "bowl", "katori", "cup", "glass", "ladle", "tablespoon",
  "tbsp", "teaspoon", "tsp", "serving", "plate", "portion"
];

function normalizeUnit(unit: string): ServingUnit {
  const normalized = unit.toLowerCase().trim();
  if (VALID_UNITS.includes(normalized as ServingUnit)) {
    return normalized as ServingUnit;
  }
  // Common aliases
  const aliases: Record<string, ServingUnit> = {
    pieces: "piece",
    units: "piece",
    nos: "piece",
    no: "piece",
    cups: "cup",
    bowls: "bowl",
    tablespoons: "tablespoon",
    teaspoons: "teaspoon",
    grams: "g",
    gram: "g",
    milliliter: "ml",
    milliliters: "ml",
    glasses: "glass",
    ladles: "ladle",
    servings: "serving",
    plates: "plate",
    portions: "portion",
  };
  return aliases[normalized] ?? "serving";
}

function validateAndSanitizeFood(food: GeminiDetectedFood): GeminiDetectedFood {
  return {
    foodName: String(food.foodName || "Unknown Food").slice(0, 100),
    localName: food.localName ? String(food.localName).slice(0, 100) : undefined,
    estimatedPortion: Math.max(0.1, Math.min(50, Number(food.estimatedPortion) || 1)),
    unit: normalizeUnit(String(food.unit || "serving")),
    estimatedCalories: Math.max(0, Math.min(5000, Math.round(Number(food.estimatedCalories) || 0))),
    confidence: ["high", "medium", "low"].includes(food.confidence) ? food.confidence : "medium",
    notes: food.notes ? String(food.notes).slice(0, 200) : undefined,
  };
}

function parseGeminiResponse(rawText: string): GeminiFoodAnalysisResponse {
  // Extract JSON from the response (sometimes wrapped in markdown code blocks)
  const jsonMatch = rawText.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new Error("No JSON found in Gemini response");
  }

  const parsed = JSON.parse(jsonMatch[0]);

  if (!Array.isArray(parsed.detectedFoods)) {
    throw new Error("Invalid response structure: detectedFoods is not an array");
  }

  const detectedFoods = parsed.detectedFoods
    .slice(0, 15) // Max 15 items per analysis
    .map(validateAndSanitizeFood);

  const totalCalories = detectedFoods.reduce(
    (sum: number, f: GeminiDetectedFood) => sum + f.estimatedCalories,
    0
  );

  return {
    detectedFoods,
    totalEstimatedCalories: Math.round(totalCalories),
    analysisNotes: parsed.analysisNotes
      ? String(parsed.analysisNotes).slice(0, 500)
      : undefined,
    overallConfidence: ["high", "medium", "low"].includes(parsed.overallConfidence)
      ? parsed.overallConfidence
      : "medium",
  };
}

export async function analyzeFoodImage(
  imageBase64: string,
  mimeType: string = "image/jpeg"
): Promise<GeminiFoodAnalysisResponse> {
  const genAI = getGeminiClient();

  const startTime = Date.now();

  try {
    const response = await genAI.models.generateContent({
      model: "gemini-3.7-flash",
      contents: [
        {
          role: "user",
          parts: [
            {
              text: FOOD_ANALYSIS_SYSTEM_PROMPT,
            },
            {
              inlineData: {
                mimeType,
                data: imageBase64,
              },
            },
            {
              text: "Please analyze this food image and return the JSON response as specified.",
            },
          ],
        },
      ],
      config: {
        temperature: 0.1, // Low temperature for more consistent structured output
        maxOutputTokens: 2048,
      },
    });

    const text = response.text;
    if (!text) {
      throw new Error("Empty response from Gemini");
    }

    const processingTime = Date.now() - startTime;
    console.log(`[Gemini] Analysis completed in ${processingTime}ms`);

    return parseGeminiResponse(text);
  } catch (error) {
    console.error("[Gemini] Analysis failed:", error);
    throw error;
  }
}

export type { GeminiFoodAnalysisResponse };
