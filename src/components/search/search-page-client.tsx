"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, Loader2, Star, Clock, Plus } from "lucide-react";
import type { Food, MealType } from "@/types";
import { AddFoodSheet } from "@/components/food/add-food-sheet";
import { format } from "date-fns";

interface SearchPageClientProps {
  recentFoods: Food[];
  favoriteFoods: Food[];
}

export function SearchPageClient({ recentFoods, favoriteFoods }: SearchPageClientProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Food[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [selectedFood, setSelectedFood] = useState<Food | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [selectedMeal, setSelectedMeal] = useState<MealType>("lunch");

  const today = format(new Date(), "yyyy-MM-dd");

  const handleSearch = async (val: string) => {
    setQuery(val);
    if (val.trim().length < 2) {
      setResults([]);
      setSearched(false);
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`/api/foods/search?q=${encodeURIComponent(val)}&per_page=20`);
      const data = await res.json();
      setResults(data.foods ?? []);
      setSearched(true);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectFood = (food: Food, mealType: MealType = "lunch") => {
    setSelectedFood(food);
    setSelectedMeal(mealType);
    setSheetOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Search input */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={query}
          onChange={(e) => handleSearch(e.target.value)}
          placeholder="Search idli, dosa, rice, chapati..."
          className="pl-9 h-12 text-base"
          autoFocus
        />
        {loading && (
          <Loader2 className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-muted-foreground" />
        )}
      </div>

      {/* Results */}
      {searched && results.length > 0 && (
        <div className="space-y-2">
          <p className="text-sm text-muted-foreground">{results.length} results</p>
          <div className="space-y-2">
            {results.map((food) => (
              <FoodResultCard
                key={food.id}
                food={food}
                onAdd={() => handleSelectFood(food)}
              />
            ))}
          </div>
        </div>
      )}

      {searched && results.length === 0 && !loading && (
        <div className="text-center py-8">
          <p className="text-muted-foreground">No results for &quot;{query}&quot;</p>
          <p className="text-sm text-muted-foreground mt-1">Try a different name or add it manually</p>
        </div>
      )}

      {/* Recent foods */}
      {!searched && recentFoods.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-muted-foreground" />
            <h3 className="font-semibold text-sm">Recent</h3>
          </div>
          <div className="space-y-2">
            {recentFoods.slice(0, 5).map((food) => (
              <FoodResultCard key={food.id} food={food} onAdd={() => handleSelectFood(food)} />
            ))}
          </div>
        </div>
      )}

      {/* Favorites */}
      {!searched && favoriteFoods.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Star className="h-4 w-4 text-amber-500 fill-amber-500" />
            <h3 className="font-semibold text-sm">Favorites</h3>
          </div>
          <div className="space-y-2">
            {favoriteFoods.slice(0, 5).map((food) => (
              <FoodResultCard key={food.id} food={food} onAdd={() => handleSelectFood(food)} />
            ))}
          </div>
        </div>
      )}

      {/* Meal selector (shown when adding) */}
      {selectedFood && (
        <AddFoodSheet
          open={sheetOpen}
          onOpenChange={setSheetOpen}
          mealType={selectedMeal}
          date={today}
          preSelectedFood={selectedFood}
        />
      )}
    </div>
  );
}

function FoodResultCard({ food, onAdd }: { food: Food; onAdd: () => void }) {
  return (
    <div className="flex items-center justify-between rounded-xl border bg-card p-3 shadow-sm">
      <div className="flex-1 min-w-0">
        <p className="font-medium truncate">{food.name}</p>
        <div className="flex items-center gap-2 mt-0.5">
          <p className="text-xs text-muted-foreground">{food.serving_size} {food.serving_unit}</p>
          {food.cuisine_region && food.cuisine_region !== "international" && food.cuisine_region !== "pan_indian" && (
            <span className="cuisine-tag">{food.cuisine_region.replace(/_/g, " ")}</span>
          )}
          {food.is_verified && <Star className="h-3 w-3 text-amber-400 fill-amber-400" />}
        </div>
      </div>
      <div className="flex items-center gap-3 ml-3 shrink-0">
        <span className="text-sm font-bold text-primary">{food.calories} kcal</span>
        <Button size="sm" variant="outline" className="h-8" onClick={onAdd}>
          <Plus className="h-3.5 w-3.5 mr-1" />
          Add
        </Button>
      </div>
    </div>
  );
}

