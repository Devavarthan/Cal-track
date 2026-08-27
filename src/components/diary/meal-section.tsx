"use client";

import { useState } from "react";
import { Plus, ChevronDown, ChevronUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FoodEntryRow } from "./food-entry-row";
import { AddFoodSheet } from "@/components/food/add-food-sheet";
import type { FoodDiaryEntry, MealType } from "@/types";
import { cn } from "@/lib/utils";

const MEAL_CONFIG: Record<MealType, { label: string; emoji: string; color: string }> = {
  breakfast: { label: "Breakfast", emoji: "🌅", color: "text-amber-500" },
  lunch: { label: "Lunch", emoji: "☀️", color: "text-orange-500" },
  snacks: { label: "Snacks", emoji: "🍎", color: "text-green-500" },
  dinner: { label: "Dinner", emoji: "🌙", color: "text-indigo-500" },
};

interface MealSectionProps {
  mealType: MealType;
  entries: FoodDiaryEntry[];
  date: string;
}

export function MealSection({ mealType, entries, date }: MealSectionProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const config = MEAL_CONFIG[mealType];
  const mealCalories = entries.reduce((sum, e) => sum + Number(e.calories_calculated), 0);

  return (
    <>
      <div className="meal-card">
        {/* Header */}
        <div className="flex items-center justify-between">
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="flex items-center gap-2 text-left"
          >
            <span className="text-lg">{config.emoji}</span>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-semibold">{config.label}</span>
                {mealCalories > 0 && (
                  <span className={cn("text-sm font-medium", config.color)}>
                    {Math.round(mealCalories)} kcal
                  </span>
                )}
              </div>
              <p className="text-xs text-muted-foreground">
                {entries.length === 0
                  ? "No foods logged"
                  : `${entries.length} item${entries.length === 1 ? "" : "s"}`}
              </p>
            </div>
          </button>

          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-muted-foreground"
              onClick={() => setCollapsed(!collapsed)}
            >
              {collapsed ? <ChevronDown className="h-4 w-4" /> : <ChevronUp className="h-4 w-4" />}
            </Button>
            <Button
              size="icon"
              variant="ghost"
              className="h-8 w-8 text-primary"
              onClick={() => setAddOpen(true)}
            >
              <Plus className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Entries */}
        {!collapsed && entries.length > 0 && (
          <div className="mt-3 space-y-0 divide-y divide-border/50">
            {entries.map((entry) => (
              <FoodEntryRow key={entry.id} entry={entry} />
            ))}
          </div>
        )}

        {/* Empty meal CTA */}
        {!collapsed && entries.length === 0 && (
          <button
            onClick={() => setAddOpen(true)}
            className="mt-3 w-full rounded-xl border border-dashed border-border p-3 text-sm text-muted-foreground hover:border-primary/50 hover:text-primary transition-colors"
          >
            + Add {config.label.toLowerCase()}
          </button>
        )}
      </div>

      <AddFoodSheet
        open={addOpen}
        onOpenChange={setAddOpen}
        mealType={mealType}
        date={date}
      />
    </>
  );
}

