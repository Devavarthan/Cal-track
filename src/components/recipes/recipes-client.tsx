"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Trash2, Plus, ChefHat } from "lucide-react";
import { FoodSearchBar } from "@/components/search/food-search-bar";
import type { Food } from "@/types";

interface Ingredient {
  food: Food;
  quantity: number;
  calories: number;
}

export function RecipesClient() {
  const [recipeName, setRecipeName] = useState("");
  const [servings, setServings] = useState("4");
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
  const [addingIngredient, setAddingIngredient] = useState(false);

  const totalCalories = ingredients.reduce((sum, i) => sum + i.calories, 0);
  const caloriesPerServing = servings ? Math.round(totalCalories / Number(servings)) : 0;

  function handleSelectFood(food: Food) {
    const qty = food.serving_size;
    setIngredients((prev) => [...prev, {
      food,
      quantity: qty,
      calories: food.calories,
    }]);
    setAddingIngredient(false);
  }

  function updateQuantity(idx: number, qty: number) {
    setIngredients((prev) => prev.map((ing, i) => {
      if (i !== idx) return ing;
      const cal = Math.round((ing.food.calories / ing.food.serving_size) * qty);
      return { ...ing, quantity: qty, calories: cal };
    }));
  }

  function removeIngredient(idx: number) {
    setIngredients((prev) => prev.filter((_, i) => i !== idx));
  }

  return (
    <div className="space-y-6">
      {/* Recipe info */}
      <div className="rounded-2xl border bg-card p-5 space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1.5 col-span-2">
            <Label>Recipe Name</Label>
            <Input
              value={recipeName}
              onChange={(e) => setRecipeName(e.target.value)}
              placeholder="e.g., Homemade Sambar"
            />
          </div>
          <div className="space-y-1.5">
            <Label>Servings</Label>
            <Input
              type="number"
              value={servings}
              onChange={(e) => setServings(e.target.value)}
              min="1"
            />
          </div>
        </div>
      </div>

      {/* Ingredients */}
      <div className="rounded-2xl border bg-card overflow-hidden">
        <div className="border-b bg-muted/50 px-4 py-3 flex items-center justify-between">
          <h3 className="font-semibold">Ingredients</h3>
          <Button size="sm" variant="outline" onClick={() => setAddingIngredient(true)}>
            <Plus className="mr-1 h-3.5 w-3.5" />
            Add
          </Button>
        </div>

        {addingIngredient && (
          <div className="border-b p-4">
            <FoodSearchBar onSelect={handleSelectFood} placeholder="Search ingredient..." />
          </div>
        )}

        {ingredients.length === 0 && !addingIngredient && (
          <div className="text-center py-8 text-muted-foreground">
            <ChefHat className="mx-auto h-8 w-8 mb-2 opacity-50" />
            <p className="text-sm">No ingredients added yet</p>
          </div>
        )}

        {ingredients.map((ing, idx) => (
          <div key={idx} className="flex items-center gap-3 border-b px-4 py-3 last:border-0">
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{ing.food.name}</p>
              <p className="text-xs text-muted-foreground">{ing.food.serving_unit}</p>
            </div>
            <Input
              type="number"
              value={ing.quantity}
              onChange={(e) => updateQuantity(idx, Number(e.target.value))}
              className="w-20 h-8 text-center"
              min="0"
            />
            <span className="text-sm font-semibold w-16 text-right">{ing.calories} kcal</span>
            <button onClick={() => removeIngredient(idx)} className="text-muted-foreground hover:text-destructive">
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}

        {ingredients.length > 0 && (
          <div className="bg-muted/30 border-t px-4 py-4 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Total calories</span>
              <span className="font-bold">{Math.round(totalCalories)} kcal</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-muted-foreground">Per serving ({servings} servings)</span>
              <span className="text-lg font-bold text-primary">{caloriesPerServing} kcal</span>
            </div>
          </div>
        )}
      </div>

      {ingredients.length > 0 && (
        <Button className="w-full" disabled={!recipeName}>
          Save Recipe
        </Button>
      )}
    </div>
  );
}

