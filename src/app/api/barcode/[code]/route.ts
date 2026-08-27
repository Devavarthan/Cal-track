import { NextRequest, NextResponse } from "next/server";
import { getFoodByBarcode } from "@/lib/actions/foods";

const OPEN_FOOD_FACTS_URL = "https://world.openfoodfacts.org/api/v2/product";

interface OpenFoodFactsProduct {
  product_name?: string;
  brands?: string;
  serving_size?: string;
  nutriments?: {
    energy_kcal_100g?: number;
    energy_kcal_serving?: number;
    proteins_100g?: number;
    carbohydrates_100g?: number;
    fat_100g?: number;
    fiber_100g?: number;
    sugars_100g?: number;
    sodium_100g?: number;
  };
}

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ code: string }> }
) {
  const { code } = await context.params;

  if (!code || code.length < 8) {
    return NextResponse.json({ error: "Invalid barcode" }, { status: 400 });
  }

  // 1. Try our database first
  const dbFood = await getFoodByBarcode(code);
  if (dbFood) {
    return NextResponse.json({
      found: true,
      source: "database",
      food: dbFood,
    });
  }

  // 2. Fall back to Open Food Facts
  try {
    const response = await fetch(
      `${OPEN_FOOD_FACTS_URL}/${encodeURIComponent(code)}?fields=product_name,brands,serving_size,nutriments`,
      {
        headers: { "User-Agent": "KaloriQ/1.0 (contact@kaloriq.app)" },
        next: { revalidate: 86400 }, // Cache for 24h
      }
    );

    if (!response.ok) {
      return NextResponse.json({ found: false, source: "not_found" });
    }

    const data = await response.json();

    if (data.status !== 1 || !data.product) {
      return NextResponse.json({ found: false, source: "not_found" });
    }

    const product: OpenFoodFactsProduct = data.product;
    const nutriments = product.nutriments ?? {};

    const calories =
      nutriments.energy_kcal_100g ??
      (nutriments.energy_kcal_serving ? nutriments.energy_kcal_serving : 0);

    return NextResponse.json({
      found: true,
      source: "open_food_facts",
      food: {
        id: null, // Not in our DB
        name: product.product_name ?? "Unknown Product",
        brand: product.brands ?? "",
        serving_size: 100,
        serving_unit: "g",
        calories: Math.round(calories),
        protein_g: Math.round((nutriments.proteins_100g ?? 0) * 10) / 10,
        carbs_g: Math.round((nutriments.carbohydrates_100g ?? 0) * 10) / 10,
        fat_g: Math.round((nutriments.fat_100g ?? 0) * 10) / 10,
        fiber_g: Math.round((nutriments.fiber_100g ?? 0) * 10) / 10,
        sugar_g: Math.round((nutriments.sugars_100g ?? 0) * 10) / 10,
        sodium_mg: Math.round((nutriments.sodium_100g ?? 0) * 1000),
        barcode: code,
        is_verified: false,
        is_custom: false,
      },
    });
  } catch (error) {
    console.error("[Barcode] Open Food Facts lookup failed:", error);
    return NextResponse.json({ found: false, source: "error" });
  }
}
