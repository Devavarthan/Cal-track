/**
 * Unit conversion utilities for KaloriQ
 * Supports kg ↔ lb and cm ↔ ft+in
 */

// Weight conversions
export function kgToLb(kg: number): number {
  return Math.round(kg * 2.20462 * 10) / 10;
}

export function lbToKg(lb: number): number {
  return Math.round((lb / 2.20462) * 10) / 10;
}

// Height conversions
export function cmToFeetInches(cm: number): { feet: number; inches: number } {
  const totalInches = cm / 2.54;
  const feet = Math.floor(totalInches / 12);
  const inches = Math.round(totalInches % 12);
  return { feet, inches };
}

export function feetInchesToCm(feet: number, inches: number): number {
  return Math.round((feet * 12 + inches) * 2.54);
}

// Display helpers
export function formatWeight(
  weightKg: number,
  unitSystem: "metric" | "imperial"
): string {
  if (unitSystem === "imperial") {
    return `${kgToLb(weightKg)} lb`;
  }
  return `${weightKg} kg`;
}

export function formatHeight(
  heightCm: number,
  unitSystem: "metric" | "imperial"
): string {
  if (unitSystem === "imperial") {
    const { feet, inches } = cmToFeetInches(heightCm);
    return `${feet}'${inches}"`;
  }
  return `${heightCm} cm`;
}

// Calorie calculation helper — scale calories for given quantity
export function calculateCaloriesForQuantity(
  caloriesPerServing: number,
  servingSize: number,
  quantity: number
): number {
  return Math.round((caloriesPerServing / servingSize) * quantity);
}

// Format large numbers nicely
export function formatCalories(calories: number): string {
  return calories.toLocaleString("en-IN");
}

// Macro display
export function formatMacro(grams: number): string {
  return `${Math.round(grams)}g`;
}
