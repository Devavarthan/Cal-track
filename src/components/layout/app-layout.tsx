"use client";

import { BottomNav } from "./bottom-nav";
import { TopBar } from "./top-bar";

export function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-muted/30">
      {/* Desktop top bar */}
      <TopBar />

      {/* Main content */}
      <main className="flex-1 pb-20 md:pb-0 md:pl-64">
        <div className="mx-auto max-w-2xl px-4 py-6 md:max-w-4xl">{children}</div>
      </main>

      {/* Mobile bottom navigation */}
      <BottomNav />

      {/* Desktop sidebar */}
      <DesktopSidebar />
    </div>
  );
}

function DesktopSidebar() {
  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 border-r bg-card md:flex md:flex-col">
      <div className="flex h-16 items-center gap-2 border-b px-6">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground font-bold text-sm">
          K
        </div>
        <span className="font-bold text-lg">KaloriQ</span>
      </div>
      <SideNavItems />
    </aside>
  );
}

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  BookOpen,
  Camera,
  Search,
  History,
  User,
  ScanBarcode,
  ChefHat,
} from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/diary", label: "Food Diary", icon: BookOpen },
  { href: "/scan", label: "Scan Food", icon: Camera },
  { href: "/search", label: "Search Food", icon: Search },
  { href: "/barcode", label: "Barcode", icon: ScanBarcode },
  { href: "/history", label: "History", icon: History },
  { href: "/recipes", label: "Recipes", icon: ChefHat },
  { href: "/profile", label: "Profile", icon: User },
];

export function SideNavItems() {
  const pathname = usePathname();

  return (
    <nav className="flex-1 space-y-1 p-3 pt-4">
      {NAV_ITEMS.map((item) => {
        const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
              isActive
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
          >
            <item.icon className="h-5 w-5 shrink-0" />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
