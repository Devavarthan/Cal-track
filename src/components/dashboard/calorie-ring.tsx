"use client";

import { formatCalories } from "@/lib/utils/unit-converter";

interface CalorieRingProps {
  goal: number;
  consumed: number;
  remaining: number;
}

const RING_SIZE = 200;
const STROKE_WIDTH = 18;
const RADIUS = (RING_SIZE - STROKE_WIDTH) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export function CalorieRing({ goal, consumed, remaining }: CalorieRingProps) {
  const percentage = Math.min(consumed / goal, 1);
  const dashOffset = CIRCUMFERENCE * (1 - percentage);
  const isOver = consumed > goal;
  const overPercent = isOver ? Math.min((consumed - goal) / goal, 1) : 0;

  return (
    <div className="rounded-2xl border bg-card p-6 shadow-sm">
      <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-center sm:gap-8">
        {/* Ring */}
        <div className="relative flex-shrink-0">
          <svg
            width={RING_SIZE}
            height={RING_SIZE}
            className="-rotate-90"
            aria-label={`${Math.round(percentage * 100)}% of daily goal consumed`}
          >
            {/* Background track */}
            <circle
              cx={RING_SIZE / 2}
              cy={RING_SIZE / 2}
              r={RADIUS}
              fill="none"
              stroke="hsl(var(--muted))"
              strokeWidth={STROKE_WIDTH}
            />
            {/* Progress */}
            <circle
              cx={RING_SIZE / 2}
              cy={RING_SIZE / 2}
              r={RADIUS}
              fill="none"
              stroke={isOver ? "hsl(var(--destructive))" : "hsl(var(--primary))"}
              strokeWidth={STROKE_WIDTH}
              strokeLinecap="round"
              strokeDasharray={CIRCUMFERENCE}
              strokeDashoffset={dashOffset}
              className="calorie-ring-progress"
            />
            {/* Over-budget indicator */}
            {isOver && (
              <circle
                cx={RING_SIZE / 2}
                cy={RING_SIZE / 2}
                r={RADIUS}
                fill="none"
                stroke="hsl(var(--destructive) / 0.3)"
                strokeWidth={STROKE_WIDTH}
                strokeLinecap="round"
                strokeDasharray={`${CIRCUMFERENCE * overPercent} ${CIRCUMFERENCE}`}
                strokeDashoffset={0}
              />
            )}
          </svg>

          {/* Center text */}
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-3xl font-bold tabular-nums">
              {formatCalories(remaining < 0 ? Math.abs(remaining) : remaining)}
            </span>
            <span className="text-xs text-muted-foreground">
              {remaining < 0 ? "over goal" : "remaining"}
            </span>
          </div>
        </div>

        {/* Stats */}
        <div className="flex w-full flex-col gap-4 sm:gap-5">
          <StatRow
            label="Daily Goal"
            value={`${formatCalories(goal)} kcal`}
            color="text-foreground"
            dot="bg-muted-foreground"
          />
          <StatRow
            label="Consumed"
            value={`${formatCalories(consumed)} kcal`}
            color="text-primary"
            dot="bg-primary"
          />
          <StatRow
            label="Remaining"
            value={`${formatCalories(Math.abs(remaining))} kcal ${remaining < 0 ? "over" : ""}`}
            color={remaining < 0 ? "text-destructive" : "text-green-600 dark:text-green-400"}
            dot={remaining < 0 ? "bg-destructive" : "bg-green-500"}
          />

          {/* Progress bar */}
          <div className="space-y-1">
            <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-primary transition-all duration-700"
                style={{ width: `${Math.min(percentage * 100, 100)}%` }}
              />
            </div>
            <p className="text-right text-xs text-muted-foreground">
              {Math.round(percentage * 100)}% of goal
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatRow({
  label,
  value,
  color,
  dot,
}: {
  label: string;
  value: string;
  color: string;
  dot: string;
}) {
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2">
        <div className={`h-3 w-3 rounded-full ${dot}`} />
        <span className="text-sm text-muted-foreground">{label}</span>
      </div>
      <span className={`text-sm font-semibold tabular-nums ${color}`}>{value}</span>
    </div>
  );
}
