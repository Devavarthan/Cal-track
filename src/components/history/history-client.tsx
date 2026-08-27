"use client";

import { useState } from "react";
import { format, startOfMonth, endOfMonth, eachDayOfInterval, getDay } from "date-fns";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ReferenceLine, ResponsiveContainer } from "recharts";
import { cn } from "@/lib/utils";

interface DayData {
  date: string;
  consumed: number;
  goal: number;
}

interface HistoryClientProps {
  initialData: DayData[];
  calorieGoal: number;
  initialYear: number;
  initialMonth: number;
}

export function HistoryClient({ initialData, calorieGoal, initialYear, initialMonth }: HistoryClientProps) {
  const [tab, setTab] = useState<"calendar" | "chart">("calendar");
  const [data] = useState<DayData[]>(initialData);
  const [currentDate] = useState(new Date(initialYear, initialMonth - 1, 1));

  const dataByDate = Object.fromEntries(data.map((d) => [d.date, d]));

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd });
  const startDayOfWeek = getDay(monthStart);

  const chartData = data
    .slice(-14)
    .map((d) => ({
      date: format(new Date(d.date + "T00:00:00"), "d MMM"),
      consumed: d.consumed,
      goal: calorieGoal,
    }));

  const avgCalories = data.length > 0
    ? Math.round(data.reduce((sum, d) => sum + d.consumed, 0) / data.length)
    : 0;
  const daysWithinGoal = data.filter((d) => d.consumed <= calorieGoal && d.consumed > 0).length;
  const daysLogged = data.filter((d) => d.consumed > 0).length;

  return (
    <div className="space-y-6">
      {/* Stats row */}
      <div className="grid grid-cols-3 gap-3">
        <div className="stat-card text-center">
          <p className="text-2xl font-bold text-primary">{avgCalories}</p>
          <p className="text-xs text-muted-foreground">Avg daily kcal</p>
        </div>
        <div className="stat-card text-center">
          <p className="text-2xl font-bold text-green-600 dark:text-green-400">{daysWithinGoal}</p>
          <p className="text-xs text-muted-foreground">Days on target</p>
        </div>
        <div className="stat-card text-center">
          <p className="text-2xl font-bold">{daysLogged}</p>
          <p className="text-xs text-muted-foreground">Days logged</p>
        </div>
      </div>

      {/* Tab switcher */}
      <div className="flex rounded-xl border bg-muted/30 p-1">
        {(["calendar", "chart"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={cn(
              "flex-1 rounded-lg py-2 text-sm font-medium transition-colors capitalize",
              tab === t ? "bg-card shadow-sm" : "text-muted-foreground hover:text-foreground"
            )}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Calendar view */}
      {tab === "calendar" && (
        <div className="rounded-2xl border bg-card p-4">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-semibold">{format(currentDate, "MMMM yyyy")}</h3>
          </div>
          <div className="grid grid-cols-7 gap-1 text-center">
            {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => (
              <div key={i} className="py-1 text-xs font-medium text-muted-foreground">{d}</div>
            ))}
            {Array.from({ length: startDayOfWeek }).map((_, i) => (
              <div key={`empty-${i}`} />
            ))}
            {days.map((day) => {
              const dateStr = format(day, "yyyy-MM-dd");
              const dayData = dataByDate[dateStr];
              const hasData = dayData && dayData.consumed > 0;
              const withinGoal = hasData && dayData.consumed <= calorieGoal;
              const isToday = dateStr === format(new Date(), "yyyy-MM-dd");

              return (
                <div
                  key={dateStr}
                  className={cn(
                    "flex h-9 w-full flex-col items-center justify-center rounded-lg text-xs transition-colors",
                    isToday ? "ring-2 ring-primary" : "",
                    hasData
                      ? withinGoal
                        ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
                        : "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200"
                      : "hover:bg-muted"
                  )}
                  title={hasData ? `${dayData.consumed} kcal` : ""}
                >
                  <span className="font-medium">{format(day, "d")}</span>
                  {hasData && (
                    <span className="text-[9px] leading-tight">{Math.round(dayData.consumed / 100) * 100}</span>
                  )}
                </div>
              );
            })}
          </div>
          <div className="mt-3 flex items-center gap-4 text-xs text-muted-foreground justify-center">
            <div className="flex items-center gap-1.5">
              <div className="h-3 w-3 rounded-sm bg-green-400" />
              Within goal
            </div>
            <div className="flex items-center gap-1.5">
              <div className="h-3 w-3 rounded-sm bg-red-400" />
              Over goal
            </div>
          </div>
        </div>
      )}

      {/* Chart view */}
      {tab === "chart" && (
        <div className="rounded-2xl border bg-card p-4">
          <h3 className="font-semibold mb-4">Last 14 Days</h3>
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={chartData} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip
                  contentStyle={{ fontSize: 12, borderRadius: 8 }}
                  formatter={(val: any) => [`${val} kcal`]}
                />
                <ReferenceLine y={calorieGoal} stroke="hsl(var(--primary))" strokeDasharray="4 4" label={{ value: "Goal", fontSize: 11 }} />
                <Bar dataKey="consumed" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} maxBarSize={40} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-center py-8 text-muted-foreground text-sm">No data yet. Start logging meals!</p>
          )}
        </div>
      )}
    </div>
  );
}

