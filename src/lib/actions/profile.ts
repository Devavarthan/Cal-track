"use server";

import { createClient } from "@/lib/supabase/server";
import { calculateCalorieGoal } from "@/lib/utils/calorie-calculator";
import { feetInchesToCm, lbToKg } from "@/lib/utils/unit-converter";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { ActionResult, OnboardingData, UserProfile } from "@/types";

export async function getProfile(): Promise<UserProfile | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const { data } = await supabase
    .from("user_profiles")
    .select("*")
    .eq("user_id", user.id)
    .single();

  return data;
}

export async function createProfile(
  data: OnboardingData
): Promise<ActionResult<UserProfile>> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  // Convert to metric internally
  const heightCm =
    data.unit_system === "imperial" && data.height_ft != null && data.height_in != null
      ? feetInchesToCm(data.height_ft, data.height_in)
      : (data.height_cm ?? 170);

  const weightKg =
    data.unit_system === "imperial" && data.weight_lb != null
      ? lbToKg(data.weight_lb)
      : (data.weight_kg ?? 70);

  const targetWeightKg =
    data.unit_system === "imperial" && data.target_weight_lb != null
      ? lbToKg(data.target_weight_lb)
      : (data.target_weight_kg ?? weightKg);

  // Calculate calorie goal
  const { goal_calories } = calculateCalorieGoal(
    weightKg,
    heightCm,
    data.age,
    data.gender,
    data.activity_level,
    data.goal
  );

  const profileData = {
    user_id: user.id,
    name: data.name,
    age: data.age,
    gender: data.gender,
    height_cm: heightCm,
    weight_kg: weightKg,
    activity_level: data.activity_level,
    goal: data.goal,
    target_weight_kg: targetWeightKg,
    unit_system: data.unit_system,
    calorie_goal: goal_calories,
    onboarding_completed: true,
  };

  const { data: profile, error } = await supabase
    .from("user_profiles")
    .upsert(profileData, { onConflict: "user_id" })
    .select()
    .single();

  if (error) {
    return { success: false, error: error.message };
  }

  // Also record initial weight
  await supabase.from("weight_history").upsert(
    {
      user_id: user.id,
      date: new Date().toISOString().split("T")[0],
      weight_kg: weightKg,
      notes: "Initial weight",
    },
    { onConflict: "user_id,date" }
  );

  return { success: true, data: profile };
}

export async function updateProfile(
  updates: Partial<OnboardingData> & { calorie_goal?: number }
): Promise<ActionResult<UserProfile>> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  // Get current profile for recalculation
  const { data: current } = await supabase
    .from("user_profiles")
    .select("*")
    .eq("user_id", user.id)
    .single();

  if (!current) {
    return { success: false, error: "Profile not found" };
  }

  const updateData: Record<string, unknown> = { ...updates };

  // Convert units if needed
  if (updates.unit_system === "imperial") {
    if (updates.height_ft != null && updates.height_in != null) {
      updateData.height_cm = feetInchesToCm(updates.height_ft, updates.height_in);
    }
    if (updates.weight_lb != null) {
      updateData.weight_kg = lbToKg(updates.weight_lb);
    }
    if (updates.target_weight_lb != null) {
      updateData.target_weight_kg = lbToKg(updates.target_weight_lb);
    }
  }

  // Recalculate calorie goal if metabolic data changed
  if (
    updates.weight_kg ||
    updates.weight_lb ||
    updates.height_cm ||
    updates.height_ft ||
    updates.activity_level ||
    updates.goal ||
    updates.age
  ) {
    const { goal_calories } = calculateCalorieGoal(
      (updateData.weight_kg as number) ?? current.weight_kg,
      (updateData.height_cm as number) ?? current.height_cm,
      updates.age ?? current.age,
      updates.gender ?? current.gender,
      updates.activity_level ?? current.activity_level,
      updates.goal ?? current.goal
    );
    updateData.calorie_goal = updates.calorie_goal ?? goal_calories;
  }

  const { data: profile, error } = await supabase
    .from("user_profiles")
    .update(updateData)
    .eq("user_id", user.id)
    .select()
    .single();

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath("/profile");
  revalidatePath("/dashboard");

  return { success: true, data: profile };
}

export async function checkOnboardingComplete(): Promise<boolean> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return false;

  const { data } = await supabase
    .from("user_profiles")
    .select("onboarding_completed")
    .eq("user_id", user.id)
    .single();

  return data?.onboarding_completed ?? false;
}
