import { NextRequest, NextResponse } from "next/server";
import { searchFoods } from "@/lib/actions/foods";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q") ?? "";
  const cuisine = searchParams.get("cuisine") ?? undefined;
  const category = searchParams.get("category") ?? undefined;
  const page = parseInt(searchParams.get("page") ?? "1");
  const perPage = parseInt(searchParams.get("per_page") ?? "20");

  const result = await searchFoods({
    query,
    cuisine_region: cuisine as Parameters<typeof searchFoods>[0]["cuisine_region"],
    category_id: category,
    page,
    per_page: Math.min(perPage, 50),
  });

  return NextResponse.json(result);
}
