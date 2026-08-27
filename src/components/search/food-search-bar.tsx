"use client";

import { useState, useCallback, useRef } from "react";
import { Input } from "@/components/ui/input";
import { Search, Loader2, Star } from "lucide-react";
import type { Food } from "@/types";
import { Badge } from "@/components/ui/badge";

interface FoodSearchBarProps {
  onSelect: (food: Food) => void;
  placeholder?: string;
}

function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const debouncedSetter = useCallback(
    (val: T) => {
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setDebouncedValue(val), delay);
    },
    [delay]
  );

  return debouncedValue;
}

export function FoodSearchBar({ onSelect, placeholder = "Search Indian foods..." }: FoodSearchBarProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Food[]>([]);
  const [loading, setLoading] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const debounceTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setQuery(val);

    if (debounceTimer.current) clearTimeout(debounceTimer.current);

    if (val.trim().length < 2) {
      setResults([]);
      setShowResults(false);
      return;
    }

    setLoading(true);
    debounceTimer.current = setTimeout(async () => {
      try {
        const res = await fetch(
          `/api/foods/search?q=${encodeURIComponent(val)}&per_page=10`
        );
        const data = await res.json();
        setResults(data.foods ?? []);
        setShowResults(true);
      } catch {
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 300);
  };

  return (
    <div className="relative">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={query}
          onChange={handleChange}
          onBlur={() => setTimeout(() => setShowResults(false), 200)}
          onFocus={() => results.length > 0 && setShowResults(true)}
          placeholder={placeholder}
          className="pl-9 pr-9"
        />
        {loading && (
          <Loader2 className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-muted-foreground" />
        )}
      </div>

      {showResults && results.length > 0 && (
        <div className="absolute inset-x-0 top-full z-50 mt-1 max-h-72 overflow-y-auto rounded-xl border bg-card shadow-lg">
          {results.map((food) => (
            <button
              key={food.id}
              className="flex w-full items-center justify-between px-4 py-3 text-left hover:bg-muted transition-colors border-b border-border/50 last:border-0"
              onMouseDown={() => {
                onSelect(food);
                setQuery(food.name);
                setShowResults(false);
              }}
            >
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{food.name}</p>
                <div className="flex items-center gap-2 mt-0.5">
                  <p className="text-xs text-muted-foreground">
                    {food.serving_size} {food.serving_unit}
                  </p>
                  {food.cuisine_region && food.cuisine_region !== "international" && (
                    <span className="cuisine-tag">{food.cuisine_region.replace("_", " ")}</span>
                  )}
                  {food.is_verified && (
                    <Star className="h-3 w-3 text-amber-500 fill-amber-500" />
                  )}
                </div>
              </div>
              <span className="ml-3 shrink-0 text-sm font-semibold text-primary">
                {food.calories} kcal
              </span>
            </button>
          ))}
        </div>
      )}

      {showResults && results.length === 0 && !loading && query.length >= 2 && (
        <div className="absolute inset-x-0 top-full z-50 mt-1 rounded-xl border bg-card p-4 shadow-lg text-center">
          <p className="text-sm text-muted-foreground">
            No results for &quot;{query}&quot;. Try a different name or add it manually.
          </p>
        </div>
      )}
    </div>
  );
}
