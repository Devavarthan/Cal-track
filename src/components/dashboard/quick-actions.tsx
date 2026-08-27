import Link from "next/link";
import { Camera, Search, ScanBarcode, Plus } from "lucide-react";

const ACTIONS = [
  {
    href: "/scan",
    icon: Camera,
    label: "Scan Food",
    sublabel: "Photo → AI",
    primary: true,
    color: "bg-primary text-primary-foreground border-primary/20",
    iconColor: "",
  },
  {
    href: "/search",
    icon: Search,
    label: "Search",
    sublabel: "Find food",
    primary: false,
    color: "bg-card border-border",
    iconColor: "text-blue-500",
  },
  {
    href: "/barcode",
    icon: ScanBarcode,
    label: "Barcode",
    sublabel: "Scan label",
    primary: false,
    color: "bg-card border-border",
    iconColor: "text-purple-500",
  },
  {
    href: "/search?mode=manual",
    icon: Plus,
    label: "Manual",
    sublabel: "Add custom",
    primary: false,
    color: "bg-card border-border",
    iconColor: "text-green-500",
  },
];

export function QuickActions() {
  return (
    <div className="grid grid-cols-4 gap-3">
      {ACTIONS.map((action) => (
        <Link
          key={action.href}
          href={action.href}
          className={`quick-action-btn border ${action.color}`}
        >
          <div
            className={`flex h-10 w-10 items-center justify-center rounded-xl ${
              action.primary ? "bg-white/20" : "bg-muted"
            }`}
          >
            <action.icon
              className={`h-5 w-5 ${action.primary ? "" : action.iconColor}`}
            />
          </div>
          <span className={`text-xs font-semibold ${action.primary ? "" : "text-foreground"}`}>
            {action.label}
          </span>
          <span className={`text-[10px] ${action.primary ? "opacity-80" : "text-muted-foreground"}`}>
            {action.sublabel}
          </span>
        </Link>
      ))}
    </div>
  );
}
