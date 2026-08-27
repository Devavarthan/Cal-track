// =============================================================================
// KaloriQ — Shared TypeScript Types
// =============================================================================

// ---------------------------------------------------------------------------
// Auth & User
// ---------------------------------------------------------------------------

export type Gender = "male" | "female" | "other";

export interface UserProfile {
  id: string;
  user_id: string;
  name: string;
  age: number;
  gender: Gender;
  height_cm: number;
  weight_kg: number;
  activity_level: ActivityLevel;
  goal: Goal;
  target_weight_kg: number;
  unit_system: "metric" | "imperial";
  calorie_goal: number;
  onboarding_completed: boolean;
  created_at: string;
  updated_at: string;
}

export type ActivityLevel =
  | "sedentary"
  | "lightly_active"
  | "moderately_active"
  | "very_active"
  | "extremely_active";

export type Goal = "lose_weight" | "maintain_weight" | "gain_weight";

export type MealType = "breakfast" | "lunch" | "snacks" | "dinner";

export type UnitSystem = "metric" | "imperial";

// ---------------------------------------------------------------------------
// Food & Nutrition
// ---------------------------------------------------------------------------

export interface Food {
  id: string;
  name: string;
  name_hindi?: string;
  name_tamil?: string;
  category_id?: string;
  cuisine_region?: CuisineRegion;
  serving_size: number;
  serving_unit: ServingUnit;
  calories: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  fiber_g: number;
  sugar_g: number;
  sodium_mg: number;
  is_verified: boolean;
  is_custom: boolean;
  created_by?: string;
  barcode?: string;
  brand_id?: string;
  created_at: string;
}

export type CuisineRegion =
  | "south_indian"
  | "north_indian"
  | "east_indian"
  | "west_indian"
  | "pan_indian"
  | "international"
  | "packaged";

export type ServingUnit =
  | "g"
  | "ml"
  | "piece"
  | "idli"
  | "dosa"
  | "chapati"
  | "roti"
  | "bowl"
  | "katori"
  | "cup"
  | "glass"
  | "ladle"
  | "tablespoon"
  | "tbsp"
  | "teaspoon"
  | "tsp"
  | "serving"
  | "plate"
  | "portion";

export interface FoodCategory {
  id: string;
  name: string;
  icon?: string;
}

export interface Brand {
  id: string;
  name: string;
  country?: string;
}

// ---------------------------------------------------------------------------
// Food Diary
// ---------------------------------------------------------------------------

export interface FoodDiaryEntry {
  id: string;
  user_id: string;
  date: string; // YYYY-MM-DD
  meal_type: MealType;
  food_id: string;
  food_name: string;
  food?: Food;
  quantity: number;
  serving_unit: ServingUnit;
  serving_size: number;
  calories_calculated: number;
  protein_g?: number;
  carbs_g?: number;
  fat_g?: number;
  notes?: string;
  source: "search" | "ai_scan" | "barcode" | "manual" | "recipe";
  created_at: string;
  updated_at: string;
}

export interface DailyDiary {
  date: string;
  goal: number;
  breakfast: FoodDiaryEntry[];
  lunch: FoodDiaryEntry[];
  snacks: FoodDiaryEntry[];
  dinner: FoodDiaryEntry[];
  total_consumed: number;
  remaining: number;
}

export interface MealSummary {
  meal_type: MealType;
  entries: FoodDiaryEntry[];
  total_calories: number;
}

// ---------------------------------------------------------------------------
// Daily Totals
// ---------------------------------------------------------------------------

export interface DailyTotals {
  date: string;
  goal: number;
  consumed: number;
  remaining: number;
  entry_count: number;
  breakdown: {
    breakfast: number;
    lunch: number;
    snacks: number;
    dinner: number;
  };
}

// ---------------------------------------------------------------------------
// Recipes
// ---------------------------------------------------------------------------

export interface Recipe {
  id: string;
  user_id: string;
  name: string;
  description?: string;
  servings: number;
  total_calories: number;
  calories_per_serving: number;
  ingredients: RecipeIngredient[];
  created_at: string;
  updated_at: string;
}

export interface RecipeIngredient {
  id: string;
  recipe_id: string;
  food_id?: string;
  food?: Food;
  food_name: string;
  quantity: number;
  serving_unit: ServingUnit;
  calories: number;
}

// ---------------------------------------------------------------------------
// AI Food Analysis
// ---------------------------------------------------------------------------

export interface AIFoodAnalysis {
  id: string;
  user_id: string;
  image_url: string;
  status: "pending" | "processing" | "completed" | "failed";
  detected_items: AIDetectedFoodItem[];
  total_estimated_calories: number;
  raw_response?: string;
  error_message?: string;
  created_at: string;
}

export interface AIDetectedFoodItem {
  id: string;
  analysis_id: string;
  food_name: string;
  estimated_portion: number;
  portion_unit: ServingUnit;
  estimated_calories: number;
  confidence: "high" | "medium" | "low";
  matched_food_id?: string;
  matched_food?: Food;
  user_confirmed: boolean;
  user_corrected_calories?: number;
}

// The structured response we request from Gemini
export interface GeminiDetectedFood {
  foodName: string;
  localName?: string;
  estimatedPortion: number;
  unit: string;
  estimatedCalories: number;
  confidence: "high" | "medium" | "low";
  notes?: string;
}

export interface GeminiFoodAnalysisResponse {
  detectedFoods: GeminiDetectedFood[];
  totalEstimatedCalories: number;
  analysisNotes?: string;
  overallConfidence: "high" | "medium" | "low";
}

// ---------------------------------------------------------------------------
// Weight Tracking
// ---------------------------------------------------------------------------

export interface WeightEntry {
  id: string;
  user_id: string;
  date: string;
  weight_kg: number;
  notes?: string;
  created_at: string;
}

// ---------------------------------------------------------------------------
// Analytics
// ---------------------------------------------------------------------------

export interface DailyCalorieStat {
  date: string;
  consumed: number;
  goal: number;
  within_goal: boolean;
}

export interface WeeklyStats {
  week_start: string;
  average_daily_calories: number;
  days_within_goal: number;
  total_days: number;
  daily_stats: DailyCalorieStat[];
}

export interface MonthlyStats {
  month: string; // YYYY-MM
  average_daily_calories: number;
  highest_day: DailyCalorieStat;
  lowest_day: DailyCalorieStat;
  days_within_goal: number;
  total_days_logged: number;
}

// ---------------------------------------------------------------------------
// Barcode / Product
// ---------------------------------------------------------------------------

export interface BarcodeProduct {
  barcode: string;
  food_id?: string;
  food?: Food;
  source: "database" | "open_food_facts";
}

// ---------------------------------------------------------------------------
// UI State
// ---------------------------------------------------------------------------

export interface SearchFilters {
  query: string;
  cuisine_region?: CuisineRegion;
  category_id?: string;
  page: number;
  per_page: number;
}

export interface SearchResult {
  foods: Food[];
  total: number;
  page: number;
  per_page: number;
  has_more: boolean;
}

export interface AddFoodPayload {
  food_id: string;
  meal_type: MealType;
  quantity: number;
  serving_unit: ServingUnit;
  date: string;
  source: FoodDiaryEntry["source"];
}

// ---------------------------------------------------------------------------
// Onboarding
// ---------------------------------------------------------------------------

export interface OnboardingData {
  name: string;
  age: number;
  gender: "male" | "female" | "other";
  height_cm?: number;
  height_ft?: number;
  height_in?: number;
  weight_kg?: number;
  weight_lb?: number;
  activity_level: ActivityLevel;
  goal: Goal;
  target_weight_kg?: number;
  target_weight_lb?: number;
  unit_system: UnitSystem;
}

export interface CalorieGoalCalculation {
  bmr: number;
  tdee: number;
  goal_calories: number;
  adjustment: number;
}

// ---------------------------------------------------------------------------
// Server Action Responses
// ---------------------------------------------------------------------------

export type ActionResult<T = void> =
  | { success: true; data: T }
  | { success: false; error: string };
