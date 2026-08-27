"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type {
  ActionResult,
  AddFoodPayload,
  DailyTotals,
  FoodDiaryEntry,
  MealType,
} from "@/types";

export async function getDiaryForDate(
  date: string
): Promise<FoodDiaryEntry[]> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data, error } = await supabase
    .from("food_diary_entries")
    .select(
      `
      *,
      food:food_id (
        id, name, calories, protein_g, carbs_g, fat_g, serving_size, serving_unit,
        cuisine_region, category_id
      )
    `
    )
    .eq("user_id", user.id)
    .eq("date", date)
    .order("created_at", { ascending: true });

  if (error) return [];
  return data ?? [];
}

export async function getDailyTotals(
  date: string
): Promise<DailyTotals | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  // Get calorie goal
  const { data: goalData } = await supabase
    .from("daily_goals")
    .select("calorie_goal")
    .eq("user_id", user.id)
    .eq("date", date)
    .single();

  const { data: profileData } = await supabase
    .from("user_profiles")
    .select("calorie_goal")
    .eq("user_id", user.id)
    .single();

  const goal =
    goalData?.calorie_goal ?? profileData?.calorie_goal ?? 2000;

  // Get diary entries
  const { data: entries } = await supabase
    .from("food_diary_entries")
    .select("meal_type, calories_calculated")
    .eq("user_id", user.id)
    .eq("date", date);

  if (!entries) {
    return { date, goal, consumed: 0, remaining: goal, entry_count: 0, breakdown: { breakfast: 0, lunch: 0, snacks: 0, dinner: 0 } };
  }

  const breakdown = { breakfast: 0, lunch: 0, snacks: 0, dinner: 0 };
  let consumed = 0;

  for (const entry of entries) {
    const cal = Number(entry.calories_calculated);
    consumed += cal;
    breakdown[entry.meal_type as MealType] += cal;
  }

  return {
    date,
    goal,
    consumed: Math.round(consumed),
    remaining: Math.round(goal - consumed),
    entry_count: entries.length,
    breakdown,
  };
}

export async function addFoodEntry(
  payload: AddFoodPayload
): Promise<ActionResult<FoodDiaryEntry>> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  // Fetch food for name and calorie calculation
  const { data: food } = await supabase
    .from("foods")
    .select("name, calories, serving_size")
    .eq("id", payload.food_id)
    .single();

  if (!food) {
    return { success: false, error: "Food not found" };
  }

  // Scale calories: (food.calories / food.serving_size) * quantity
  const caloriesPerUnit = food.calories / food.serving_size;
  const calculatedCalories = Math.round(caloriesPerUnit * payload.quantity);

  const { data: entry, error } = await supabase
    .from("food_diary_entries")
    .insert({
      user_id: user.id,
      date: payload.date,
      meal_type: payload.meal_type,
      food_id: payload.food_id,
      food_name: food.name,
      quantity: payload.quantity,
      serving_unit: payload.serving_unit,
      serving_size: food.serving_size,
      calories_calculated: calculatedCalories,
      source: payload.source,
    })
    .select()
    .single();

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath("/dashboard");
  revalidatePath("/diary");
  revalidatePath(`/diary/${payload.date}`);

  return { success: true, data: entry };
}

export async function updateFoodEntry(
  entryId: string,
  updates: { quantity?: number; meal_type?: MealType; calories_calculated?: number }
): Promise<ActionResult<FoodDiaryEntry>> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  // Get existing entry to recalculate calories
  const { data: existing } = await supabase
    .from("food_diary_entries")
    .select("*, food:food_id(calories, serving_size)")
    .eq("id", entryId)
    .eq("user_id", user.id)
    .single();

  if (!existing) {
    return { success: false, error: "Entry not found" };
  }

  let calculatedCalories = updates.calories_calculated;
  if (updates.quantity != null && existing.food) {
    const caloriesPerUnit = existing.food.calories / existing.food.serving_size;
    calculatedCalories = Math.round(caloriesPerUnit * updates.quantity);
  }

  const { data: entry, error } = await supabase
    .from("food_diary_entries")
    .update({
      ...updates,
      ...(calculatedCalories != null ? { calories_calculated: calculatedCalories } : {}),
    })
    .eq("id", entryId)
    .eq("user_id", user.id)
    .select()
    .single();

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath("/dashboard");
  revalidatePath("/diary");

  return { success: true, data: entry };
}

export async function deleteFoodEntry(entryId: string): Promise<ActionResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { error } = await supabase
    .from("food_diary_entries")
    .delete()
    .eq("id", entryId)
    .eq("user_id", user.id);

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath("/dashboard");
  revalidatePath("/diary");

  return { success: true, data: undefined };
}

export async function getCalendarData(
  year: number,
  month: number
): Promise<Array<{ date: string; consumed: number; goal: number }>> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return [];

  const startDate = `${year}-${String(month).padStart(2, "0")}-01`;
  const endDate = new Date(year, month, 0).toISOString().split("T")[0];

  const { data: entries } = await supabase
    .from("food_diary_entries")
    .select("date, calories_calculated")
    .eq("user_id", user.id)
    .gte("date", startDate)
    .lte("date", endDate);

  const { data: profile } = await supabase
    .from("user_profiles")
    .select("calorie_goal")
    .eq("user_id", user.id)
    .single();

  const defaultGoal = profile?.calorie_goal ?? 2000;

  // Aggregate by date
  const byDate: Record<string, number> = {};
  for (const entry of entries ?? []) {
    byDate[entry.date] = (byDate[entry.date] ?? 0) + Number(entry.calories_calculated);
  }

  return Object.entries(byDate).map(([date, consumed]) => ({
    date,
    consumed: Math.round(consumed),
    goal: defaultGoal,
  }));
}
