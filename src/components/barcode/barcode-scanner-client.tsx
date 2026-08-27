"use client";

import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { ScanBarcode, Loader2, AlertTriangle, Plus, X } from "lucide-react";
import { toast } from "sonner";
import { addFoodEntry } from "@/lib/actions/diary";
import { format } from "date-fns";
import type { MealType } from "@/types";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface BarcodeProduct {
  name: string;
  brand?: string;
  serving_size: number;
  serving_unit: string;
  calories: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  id?: string;
}

export function BarcodeScannerClient() {
  const [scanning, setScanning] = useState(false);
  const [loading, setLoading] = useState(false);
  const [product, setProduct] = useState<BarcodeProduct | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [mealType, setMealType] = useState<MealType>("lunch");
  const [manualCode, setManualCode] = useState("");
  const videoRef = useRef<HTMLVideoElement>(null);
  const today = format(new Date(), "yyyy-MM-dd");

  async function lookupBarcode(code: string) {
    setLoading(true);
    setNotFound(false);
    setProduct(null);
    try {
      const res = await fetch(`/api/barcode/${encodeURIComponent(code)}`);
      const data = await res.json();
      if (data.found && data.food) {
        setProduct(data.food);
      } else {
        setNotFound(true);
      }
    } catch {
      toast.error("Failed to look up barcode. Please try again.");
    } finally {
      setLoading(false);
      setScanning(false);
    }
  }

  async function startScanner() {
    setScanning(true);
    try {
      // Dynamically import ZXing to avoid SSR issues
      const { BrowserMultiFormatReader } = await import("@zxing/library");
      const codeReader = new BrowserMultiFormatReader();
      const devices = await codeReader.listVideoInputDevices();
      const deviceId = devices[devices.length - 1]?.deviceId; // prefer back camera

      if (!videoRef.current) return;

      await codeReader.decodeFromVideoDevice(deviceId, videoRef.current, async (result) => {
        if (result) {
          codeReader.reset();
          setScanning(false);
          await lookupBarcode(result.getText());
        }
      });
    } catch (err) {
      console.error(err);
      toast.error("Camera access denied. Please allow camera permissions.");
      setScanning(false);
    }
  }

  async function addToDiary() {
    if (!product?.id) {
      toast.info("This product is not in our database. Please search for it manually.");
      return;
    }
    const result = await addFoodEntry({
      food_id: product.id,
      meal_type: mealType,
      quantity: 1,
      serving_unit: "serving",
      date: today,
      source: "barcode",
    });
    if (result.success) {
      toast.success(`${product.name} added to ${mealType}`);
      setProduct(null);
    } else {
      toast.error(result.error);
    }
  }

  return (
    <div className="space-y-4">
      {/* Scanner viewport */}
      {scanning && (
        <div className="relative overflow-hidden rounded-2xl border bg-black aspect-[4/3]">
          <video ref={videoRef} className="h-full w-full object-cover" />
          {/* Scan overlay */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="relative h-48 w-64">
              <div className="absolute inset-0 border-2 border-primary/50 rounded-lg" />
              <div className="absolute top-0 left-0 h-6 w-6 border-t-2 border-l-2 border-primary rounded-tl-lg" />
              <div className="absolute top-0 right-0 h-6 w-6 border-t-2 border-r-2 border-primary rounded-tr-lg" />
              <div className="absolute bottom-0 left-0 h-6 w-6 border-b-2 border-l-2 border-primary rounded-bl-lg" />
              <div className="absolute bottom-0 right-0 h-6 w-6 border-b-2 border-r-2 border-primary rounded-br-lg" />
              <div className="absolute left-0 right-0 h-0.5 bg-primary/70 animate-scan-line" />
            </div>
          </div>
          <button
            className="absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-full bg-black/60 text-white"
            onClick={() => setScanning(false)}
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Start scanner */}
      {!scanning && !product && !notFound && (
        <div className="space-y-4">
          <button
            onClick={startScanner}
            disabled={loading}
            className="flex w-full flex-col items-center gap-3 rounded-2xl border-2 border-dashed border-primary/40 bg-primary/5 p-10 transition-colors hover:border-primary hover:bg-primary/10 active:scale-95"
          >
            <ScanBarcode className="h-12 w-12 text-primary" />
            <div className="text-center">
              <p className="font-semibold">Scan Barcode</p>
              <p className="text-sm text-muted-foreground">Point camera at a food barcode</p>
            </div>
          </button>

          <div className="flex items-center gap-3">
            <div className="h-px flex-1 bg-border" />
            <span className="text-xs text-muted-foreground">or enter manually</span>
            <div className="h-px flex-1 bg-border" />
          </div>

          <div className="flex gap-2">
            <input
              value={manualCode}
              onChange={(e) => setManualCode(e.target.value)}
              placeholder="Enter barcode number"
              className="flex h-10 flex-1 rounded-md border bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            />
            <Button onClick={() => manualCode && lookupBarcode(manualCode)} disabled={!manualCode || loading}>
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Search"}
            </Button>
          </div>
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div className="text-center py-8">
          <Loader2 className="mx-auto h-8 w-8 animate-spin text-primary" />
          <p className="mt-2 text-sm text-muted-foreground">Looking up product...</p>
        </div>
      )}

      {/* Product found */}
      {product && !loading && (
        <div className="space-y-4 animate-slide-up">
          <div className="rounded-2xl border bg-card p-5 shadow-sm">
            <h3 className="font-bold text-lg">{product.name}</h3>
            {product.brand && <p className="text-sm text-muted-foreground">{product.brand}</p>}
            <div className="mt-4 grid grid-cols-4 gap-3 text-center">
              {[
                { label: "Calories", value: `${product.calories}`, unit: "kcal", highlight: true },
                { label: "Protein", value: `${product.protein_g}`, unit: "g" },
                { label: "Carbs", value: `${product.carbs_g}`, unit: "g" },
                { label: "Fat", value: `${product.fat_g}`, unit: "g" },
              ].map((item) => (
                <div key={item.label} className={`rounded-xl p-2 ${item.highlight ? "bg-primary/10" : "bg-muted/50"}` }>
                  <p className={`text-lg font-bold ${item.highlight ? "text-primary" : ""}`}>{item.value}</p>
                  <p className="text-xs text-muted-foreground">{item.unit}</p>
                  <p className="text-xs text-muted-foreground">{item.label}</p>
                </div>
              ))}
            </div>
            <p className="mt-2 text-xs text-muted-foreground">Per {product.serving_size} {product.serving_unit}</p>
          </div>

          <Select value={mealType} onValueChange={(v) => setMealType(v as MealType)}>
            <SelectTrigger>
              <SelectValue placeholder="Add to meal" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="breakfast">🌅 Breakfast</SelectItem>
              <SelectItem value="lunch">☀️ Lunch</SelectItem>
              <SelectItem value="snacks">🍎 Snacks</SelectItem>
              <SelectItem value="dinner">🌙 Dinner</SelectItem>
            </SelectContent>
          </Select>

          <div className="flex gap-3">
            <Button variant="outline" className="flex-1" onClick={() => setProduct(null)}>
              Scan Again
            </Button>
            <Button className="flex-1" onClick={addToDiary}>
              <Plus className="mr-2 h-4 w-4" />
              Add to Diary
            </Button>
          </div>
        </div>
      )}

      {/* Not found */}
      {notFound && !loading && (
        <div className="text-center py-8 space-y-3">
          <AlertTriangle className="mx-auto h-10 w-10 text-amber-500" />
          <h3 className="font-semibold">Product not found</h3>
          <p className="text-sm text-muted-foreground">
            We couldn&apos;t find this barcode in our database or Open Food Facts.
          </p>
          <div className="flex gap-3 justify-center">
            <Button variant="outline" onClick={() => setNotFound(false)}>Scan Again</Button>
            <Button onClick={() => window.location.href = "/search?mode=manual"}>Add Manually</Button>
          </div>
        </div>
      )}
    </div>
  );
}

