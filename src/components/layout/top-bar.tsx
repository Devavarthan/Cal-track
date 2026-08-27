"use client";

import { ThemeToggle } from "@/components/ui/theme-toggle";
import { format } from "date-fns";
import { Bell } from "lucide-react";

export function TopBar() {
  const today = format(new Date(), "EEEE, d MMMM");

  return (
    <header className="sticky top-0 z-40 flex h-16 items-center justify-between border-b bg-card px-4 md:hidden">
      <div>
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary text-primary-foreground font-bold text-xs">
            K
          </div>
          <span className="font-bold">KaloriQ</span>
        </div>
        <p className="text-xs text-muted-foreground">{today}</p>
      </div>
      <div className="flex items-center gap-2">
        <ThemeToggle />
        <button className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted">
          <Bell className="h-4 w-4" />
        </button>
      </div>
    </header>
  );
}
