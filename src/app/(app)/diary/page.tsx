import { getDailyTotals, getDiaryForDate } from "@/lib/actions/diary";
import { MealSection } from "@/components/diary/meal-section";
import { DiaryTotals } from "@/components/diary/diary-totals";
import { EmptyDiary } from "@/components/diary/empty-diary";
import { format } from "date-fns";
import type { MealType } from "@/types";

export const metadata = { title: "Food Diary" };

export default async function DiaryPage() {
  const today = new Date().toISOString().split("T")[0];
  const [entries, totals] = await Promise.all([
    getDiaryForDate(today),
    getDailyTotals(today),
  ]);

  const goal = totals?.goal ?? 2000;
  const consumed = totals?.consumed ?? 0;
  const remaining = goal - consumed;

  const mealTypes: MealType[] = ["breakfast", "lunch", "snacks", "dinner"];
  const entriesByMeal = mealTypes.reduce(
    (acc, meal) => ({ ...acc, [meal]: entries.filter((e) => e.meal_type === meal) }),
    {} as Record<MealType, typeof entries>
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Food Diary</h1>
        <p className="text-sm text-muted-foreground">{format(new Date(), "EEEE, MMMM d")}</p>
      </div>

      {entries.length === 0 ? (
        <EmptyDiary date={today} />
      ) : (
        <div className="space-y-4">
          {mealTypes.map((m) => (
            <MealSection key={m} mealType={m} entries={entriesByMeal[m]} date={today} />
          ))}
          <DiaryTotals consumed={consumed} goal={goal} remaining={remaining} />
        </div>
      )}
    </div>
  );
}

