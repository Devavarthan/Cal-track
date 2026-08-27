import { Suspense } from "react";
import { getDailyTotals, getDiaryForDate } from "@/lib/actions/diary";
import { getProfile } from "@/lib/actions/profile";
import { CalorieRing } from "@/components/dashboard/calorie-ring";
import { QuickActions } from "@/components/dashboard/quick-actions";
import { MealSection } from "@/components/diary/meal-section";
import { DiaryTotals } from "@/components/diary/diary-totals";
import { EmptyDiary } from "@/components/diary/empty-diary";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";
import type { MealType } from "@/types";

export const metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const today = new Date().toISOString().split("T")[0];

  const [totals, entries, profile] = await Promise.all([
    getDailyTotals(today),
    getDiaryForDate(today),
    getProfile(),
  ]);

  const goal = totals?.goal ?? profile?.calorie_goal ?? 2000;
  const consumed = totals?.consumed ?? 0;
  const remaining = goal - consumed;

  const mealTypes: MealType[] = ["breakfast", "lunch", "snacks", "dinner"];
  const entriesByMeal = mealTypes.reduce(
    (acc, meal) => ({
      ...acc,
      [meal]: entries.filter((e) => e.meal_type === meal),
    }),
    {} as Record<MealType, typeof entries>
  );

  const hasAnyEntries = entries.length > 0;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Date */}
      <div>
        <h1 className="text-2xl font-bold">Today</h1>
        <p className="text-sm text-muted-foreground">
          {format(new Date(), "EEEE, MMMM d, yyyy")}
        </p>
      </div>

      {/* Calorie Ring */}
      <Suspense fallback={<Skeleton className="h-56 w-full rounded-2xl" />}>
        <CalorieRing goal={goal} consumed={consumed} remaining={remaining} />
      </Suspense>

      {/* Quick Actions */}
      <QuickActions />

      {/* Food Diary */}
      <div>
        <h2 className="mb-3 text-lg font-semibold">Today&apos;s Food Diary</h2>

        {!hasAnyEntries ? (
          <EmptyDiary date={today} />
        ) : (
          <div className="space-y-4">
            {mealTypes.map((mealType) => (
              <MealSection
                key={mealType}
                mealType={mealType}
                entries={entriesByMeal[mealType]}
                date={today}
              />
            ))}
            <DiaryTotals consumed={consumed} goal={goal} remaining={remaining} />
          </div>
        )}
      </div>
    </div>
  );
}
