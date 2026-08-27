import { Metadata } from "next";
import { ScanPageClient } from "@/components/scan/scan-page-client";

export const metadata: Metadata = { title: "Scan Food" };

export default function ScanPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Scan Food</h1>
        <p className="text-sm text-muted-foreground">Take a photo to identify food with AI</p>
      </div>
      <ScanPageClient />
    </div>
  );
}

