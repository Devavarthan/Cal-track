import { type ActivityLevel, type Goal, type CalorieGoalCalculation } from "@/types";

/**
 * Calculate Basal Metabolic Rate using Mifflin-St Jeor equation
 */
export function calculateBMR(
  weightKg: number,
  heightCm: number,
  age: number,
  gender: "male" | "female" | "other"
): number {
  // Mifflin-St Jeor
  const base = 10 * weightKg + 6.25 * heightCm - 5 * age;
  if (gender === "male") return Math.round(base + 5);
  if (gender === "female") return Math.round(base - 161);
  // "other" — average
  return Math.round(base - 78);
}

const ACTIVITY_MULTIPLIERS: Record<ActivityLevel, number> = {
  sedentary: 1.2,          // Little or no exercise
  lightly_active: 1.375,   // Light exercise 1-3 days/week
  moderately_active: 1.55, // Moderate exercise 3-5 days/week
  very_active: 1.725,      // Hard exercise 6-7 days/week
  extremely_active: 1.9,   // Very hard exercise, physical job
};

/**
 * Calculate Total Daily Energy Expenditure
 */
export function calculateTDEE(bmr: number, activityLevel: ActivityLevel): number {
  return Math.round(bmr * ACTIVITY_MULTIPLIERS[activityLevel]);
}

const GOAL_ADJUSTMENTS: Record<Goal, number> = {
  lose_weight: -500,      // ~0.5 kg/week deficit
  maintain_weight: 0,
  gain_weight: 300,       // Lean bulk surplus
};

/**
 * Calculate recommended daily calorie goal
 */
export function calculateCalorieGoal(
  weightKg: number,
  heightCm: number,
  age: number,
  gender: "male" | "female" | "other",
  activityLevel: ActivityLevel,
  goal: Goal
): CalorieGoalCalculation {
  const bmr = calculateBMR(weightKg, heightCm, age, gender);
  const tdee = calculateTDEE(bmr, activityLevel);
  const adjustment = GOAL_ADJUSTMENTS[goal];
  const goal_calories = Math.max(1200, tdee + adjustment); // Minimum 1200 kcal

  return {
    bmr,
    tdee,
    goal_calories: Math.round(goal_calories),
    adjustment,
  };
}

export const ACTIVITY_LEVEL_LABELS: Record<ActivityLevel, string> = {
  sedentary: "Sedentary (desk job, little exercise)",
  lightly_active: "Lightly Active (light exercise 1-3 days/week)",
  moderately_active: "Moderately Active (moderate exercise 3-5 days/week)",
  very_active: "Very Active (hard exercise 6-7 days/week)",
  extremely_active: "Extremely Active (physical job + hard exercise)",
};

export const GOAL_LABELS: Record<Goal, string> = {
  lose_weight: "Lose Weight",
  maintain_weight: "Maintain Weight",
  gain_weight: "Gain Weight / Build Muscle",
};
