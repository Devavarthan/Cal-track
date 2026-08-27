import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Camera, Search, Plus, UtensilsCrossed } from "lucide-react";

export function EmptyDiary({ date }: { date: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-border bg-card p-8 text-center">
      <div className="mb-4 flex justify-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-muted">
          <UtensilsCrossed className="h-8 w-8 text-muted-foreground" />
        </div>
      </div>
      <h3 className="mb-1 font-semibold">No food logged yet</h3>
      <p className="mb-6 text-sm text-muted-foreground">
        Start tracking your meals to see your daily calorie progress
      </p>
      <div className="flex flex-col gap-2 sm:flex-row sm:justify-center">
        <Link href="/scan">
          <Button className="w-full sm:w-auto">
            <Camera className="mr-2 h-4 w-4" />
            Scan Food
          </Button>
        </Link>
        <Link href="/search">
          <Button variant="outline" className="w-full sm:w-auto">
            <Search className="mr-2 h-4 w-4" />
            Search Food
          </Button>
        </Link>
        <Link href="/search?mode=manual">
          <Button variant="ghost" className="w-full sm:w-auto">
            <Plus className="mr-2 h-4 w-4" />
            Add Manually
          </Button>
        </Link>
      </div>
    </div>
  );
}

