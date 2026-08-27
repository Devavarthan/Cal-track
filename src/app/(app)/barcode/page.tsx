import { Metadata } from "next";
import { BarcodeScannerClient } from "@/components/barcode/barcode-scanner-client";

export const metadata: Metadata = { title: "Barcode Scanner" };

export default function BarcodePage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Barcode Scanner</h1>
        <p className="text-sm text-muted-foreground">Scan packaged food to get nutrition info</p>
      </div>
      <BarcodeScannerClient />
    </div>
  );
}

