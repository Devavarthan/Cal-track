"use server";

import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import type { ActionResult, Food, SearchResult, SearchFilters } from "@/types";

export async function searchFoods(filters: SearchFilters): Promise<SearchResult> {
  const supabase = await createClient();

  const { query, cuisine_region, category_id, page = 1, per_page = 20 } = filters;
  const offset = (page - 1) * per_page;

  let dbQuery = supabase
    .from("foods")
    .select("*", { count: "exact" });

  if (query && query.trim().length > 0) {
    // Use ilike for partial match (trigram index will accelerate this)
    dbQuery = dbQuery.ilike("name", `%${query.trim()}%`);
  }

  if (cuisine_region) {
    dbQuery = dbQuery.eq("cuisine_region", cuisine_region);
  }

  if (category_id) {
    dbQuery = dbQuery.eq("category_id", category_id);
  }

  const { data, count, error } = await dbQuery
    .order("is_verified", { ascending: false })
    .order("name", { ascending: true })
    .range(offset, offset + per_page - 1);

  if (error) {
    return { foods: [], total: 0, page, per_page, has_more: false };
  }

  return {
    foods: data ?? [],
    total: count ?? 0,
    page,
    per_page,
    has_more: (count ?? 0) > offset + per_page,
  };
}

export async function getFoodById(id: string): Promise<Food | null> {
  const supabase = await createClient();

  const { data } = await supabase
    .from("foods")
    .select("*")
    .eq("id", id)
    .single();

  return data;
}

export async function getRecentFoods(): Promise<Food[]> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return [];

  const { data } = await supabase
    .from("recent_foods")
    .select("food:food_id(*), use_count, last_used_at")
    .eq("user_id", user.id)
    .order("last_used_at", { ascending: false })
    .limit(10);

  return (data?.map((d) => d.food).filter(Boolean) as unknown as Food[]) ?? [];
}

export async function getFavoriteFoods(): Promise<Food[]> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return [];

  const { data } = await supabase
    .from("favorite_foods")
    .select("food:food_id(*)")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  return (data?.map((d) => d.food).filter(Boolean) as unknown as Food[]) ?? [];
}

export async function toggleFavorite(foodId: string): Promise<ActionResult<{ isFavorite: boolean }>> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  // Check if already favorite
  const { data: existing } = await supabase
    .from("favorite_foods")
    .select("id")
    .eq("user_id", user.id)
    .eq("food_id", foodId)
    .single();

  if (existing) {
    await supabase
      .from("favorite_foods")
      .delete()
      .eq("user_id", user.id)
      .eq("food_id", foodId);
    return { success: true, data: { isFavorite: false } };
  } else {
    await supabase
      .from("favorite_foods")
      .insert({ user_id: user.id, food_id: foodId });
    return { success: true, data: { isFavorite: true } };
  }
}

export async function createCustomFood(
  foodData: Omit<Food, "id" | "created_at" | "updated_at" | "is_verified" | "created_by">
): Promise<ActionResult<Food>> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data, error } = await supabase
    .from("foods")
    .insert({
      ...foodData,
      is_custom: true,
      is_verified: false,
      created_by: user.id,
    })
    .select()
    .single();

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath("/search");
  return { success: true, data };
}

export async function getFoodByBarcode(barcode: string): Promise<Food | null> {
  const supabase = await createClient();

  const { data } = await supabase
    .from("foods")
    .select("*")
    .eq("barcode", barcode)
    .single();

  return data;
}
