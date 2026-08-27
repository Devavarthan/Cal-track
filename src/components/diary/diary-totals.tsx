import { formatCalories } from "@/lib/utils/unit-converter";
import { cn } from "@/lib/utils";

interface DiaryTotalsProps {
  consumed: number;
  goal: number;
  remaining: number;
}

export function DiaryTotals({ consumed, goal, remaining }: DiaryTotalsProps) {
  const isOver = remaining < 0;

  return (
    <div className="rounded-xl border bg-card p-4 shadow-sm">
      <div className="flex items-center justify-between">
        <div className="text-center flex-1">
          <p className="text-xs text-muted-foreground">Goal</p>
          <p className="text-lg font-bold tabular-nums">{formatCalories(goal)}</p>
          <p className="text-xs text-muted-foreground">kcal</p>
        </div>
        <div className="h-8 w-px bg-border" />
        <div className="text-center flex-1">
          <p className="text-xs text-muted-foreground">Consumed</p>
          <p className="text-lg font-bold tabular-nums text-primary">{formatCalories(consumed)}</p>
          <p className="text-xs text-muted-foreground">kcal</p>
        </div>
        <div className="h-8 w-px bg-border" />
        <div className="text-center flex-1">
          <p className="text-xs text-muted-foreground">{isOver ? "Over" : "Remaining"}</p>
          <p className={cn("text-lg font-bold tabular-nums", isOver ? "text-destructive" : "text-green-600 dark:text-green-400")}>
            {formatCalories(Math.abs(remaining))}
          </p>
          <p className="text-xs text-muted-foreground">kcal</p>
        </div>
      </div>
    </div>
  );
}

