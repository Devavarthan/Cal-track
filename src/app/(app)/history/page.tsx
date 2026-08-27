import { Metadata } from "next";
import { getCalendarData } from "@/lib/actions/diary";
import { HistoryClient } from "@/components/history/history-client";
import { getProfile } from "@/lib/actions/profile";

export const metadata: Metadata = { title: "Calorie History" };

export default async function HistoryPage() {
  const now = new Date();
  const [calendarData, profile] = await Promise.all([
    getCalendarData(now.getFullYear(), now.getMonth() + 1),
    getProfile(),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">History</h1>
        <p className="text-sm text-muted-foreground">Your calorie tracking history</p>
      </div>
      <HistoryClient
        initialData={calendarData}
        calorieGoal={profile?.calorie_goal ?? 2000}
        initialYear={now.getFullYear()}
        initialMonth={now.getMonth() + 1}
      />
    </div>
  );
}

