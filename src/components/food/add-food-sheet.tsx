"use client";

import { useState } from "react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { addFoodEntry } from "@/lib/actions/diary";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import type { Food, MealType, ServingUnit } from "@/types";
import { FoodSearchBar } from "@/components/search/food-search-bar";

const SERVING_UNITS: { value: ServingUnit; label: string }[] = [
  { value: "g", label: "grams (g)" },
  { value: "ml", label: "milliliters (ml)" },
  { value: "piece", label: "piece" },
  { value: "idli", label: "idli" },
  { value: "dosa", label: "dosa" },
  { value: "chapati", label: "chapati/roti" },
  { value: "katori", label: "katori (small bowl)" },
  { value: "bowl", label: "bowl" },
  { value: "cup", label: "cup" },
  { value: "glass", label: "glass" },
  { value: "tablespoon", label: "tablespoon (tbsp)" },
  { value: "teaspoon", label: "teaspoon (tsp)" },
  { value: "serving", label: "serving" },
  { value: "plate", label: "plate" },
];

interface AddFoodSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mealType: MealType;
  date: string;
  preSelectedFood?: Food;
}

export function AddFoodSheet({
  open,
  onOpenChange,
  mealType,
  date,
  preSelectedFood,
}: AddFoodSheetProps) {
  const [selectedFood, setSelectedFood] = useState<Food | null>(preSelectedFood ?? null);
  const [quantity, setQuantity] = useState("1");
  const [servingUnit, setServingUnit] = useState<ServingUnit>(preSelectedFood?.serving_unit ?? "serving");
  const [adding, setAdding] = useState(false);

  const estimatedCalories = selectedFood
    ? Math.round((selectedFood.calories / selectedFood.serving_size) * Number(quantity || 0))
    : 0;

  async function handleAdd() {
    if (!selectedFood) return;
    setAdding(true);

    const result = await addFoodEntry({
      food_id: selectedFood.id,
      meal_type: mealType,
      quantity: Number(quantity),
      serving_unit: servingUnit,
      date,
      source: "search",
    });

    if (!result.success) {
      toast.error(result.error);
    } else {
      toast.success(`${selectedFood.name} added to ${mealType}`);
      onOpenChange(false);
      setSelectedFood(null);
      setQuantity("1");
    }
    setAdding(false);
  }

  const mealLabels: Record<MealType, string> = {
    breakfast: "Breakfast",
    lunch: "Lunch",
    snacks: "Snacks",
    dinner: "Dinner",
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="h-[80vh] overflow-y-auto rounded-t-2xl">
        <SheetHeader className="mb-4">
          <SheetTitle>Add to {mealLabels[mealType]}</SheetTitle>
        </SheetHeader>

        <div className="space-y-4">
          {!selectedFood ? (
            <>
              <p className="text-sm text-muted-foreground">Search for a food to add:</p>
              <FoodSearchBar
                onSelect={(food) => {
                  setSelectedFood(food);
                  setServingUnit(food.serving_unit);
                }}
              />
            </>
          ) : (
            <>
              {/* Selected food */}
              <div className="rounded-xl border bg-muted/50 p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-semibold">{selectedFood.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {selectedFood.calories} kcal per {selectedFood.serving_size} {selectedFood.serving_unit}
                    </p>
                  </div>
                  <button
                    onClick={() => setSelectedFood(null)}
                    className="text-xs text-primary hover:underline"
                  >
                    Change
                  </button>
                </div>
              </div>

              {/* Quantity & unit */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label>Quantity</Label>
                  <Input
                    type="number"
                    min="0.1"
                    step="0.5"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    className="text-center text-lg font-semibold"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Unit</Label>
                  <Select
                    value={servingUnit}
                    onValueChange={(v) => setServingUnit(v as ServingUnit)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {SERVING_UNITS.map((u) => (
                        <SelectItem key={u.value} value={u.value}>
                          {u.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Calorie estimate */}
              <div className="rounded-xl bg-primary/10 p-4 text-center">
                <p className="text-3xl font-bold text-primary">{estimatedCalories}</p>
                <p className="text-sm text-muted-foreground">estimated calories</p>
              </div>

              <Button
                className="w-full h-12 text-base"
                onClick={handleAdd}
                disabled={adding || Number(quantity) <= 0}
              >
                {adding ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                Add to {mealLabels[mealType]}
              </Button>
            </>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}

