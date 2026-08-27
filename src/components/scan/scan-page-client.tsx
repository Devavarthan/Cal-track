"use client";

import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Camera, Upload, Loader2, AlertTriangle, CheckCircle2, X } from "lucide-react";
import { toast } from "sonner";
import { addFoodEntry } from "@/lib/actions/diary";
import { format } from "date-fns";
import type { MealType } from "@/types";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { AI_DISCLAIMER } from "@/lib/gemini/prompts";

interface DetectedFood {
  food_name: string;
  local_name?: string;
  estimated_portion: number;
  portion_unit: string;
  estimated_calories: number;
  confidence: "high" | "medium" | "low";
  matched_food_id?: string;
}

interface AnalysisResult {
  analysisId: string;
  detectedFoods: DetectedFood[];
  totalEstimatedCalories: number;
  overallConfidence: string;
  analysisNotes?: string;
}

const STEPS = [
  "Analyzing your meal...",
  "Detecting food items...",
  "Estimating portions...",
  "Calculating calories...",
];

const MEAL_OPTIONS: { value: MealType; label: string }[] = [
  { value: "breakfast", label: "🌅 Breakfast" },
  { value: "lunch", label: "☀️ Lunch" },
  { value: "snacks", label: "🍎 Snacks" },
  { value: "dinner", label: "🌙 Dinner" },
];

export function ScanPageClient() {
  const [image, setImage] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [step, setStep] = useState(0);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [editedFoods, setEditedFoods] = useState<DetectedFood[]>([]);
  const [mealType, setMealType] = useState<MealType>("lunch");
  const [adding, setAdding] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraRef = useRef<HTMLInputElement>(null);

  const today = format(new Date(), "yyyy-MM-dd");

  const handleFile = (file: File) => {
    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file");
      return;
    }
    setImageFile(file);
    const reader = new FileReader();
    reader.onload = (e) => setImage(e.target?.result as string);
    reader.readAsDataURL(file);
    setResult(null);
  };

  async function analyze() {
    if (!imageFile) return;
    setAnalyzing(true);
    setStep(0);

    // Step animation
    const stepInterval = setInterval(() => {
      setStep((s) => Math.min(s + 1, STEPS.length - 1));
    }, 1200);

    try {
      const fd = new FormData();
      fd.append("image", imageFile);

      const res = await fetch("/api/analyze-food", { method: "POST", body: fd });
      const data = await res.json();

      if (!res.ok) {
        toast.error(data.error ?? "Analysis failed");
        return;
      }

      setResult(data);
      setEditedFoods(data.detectedFoods);
    } catch {
      toast.error("Unable to analyze this image. Please try a clearer photo or search food manually.");
    } finally {
      clearInterval(stepInterval);
      setAnalyzing(false);
    }
  }

  async function addAllToDiary() {
    if (!editedFoods.length) return;
    setAdding(true);

    let addedCount = 0;
    for (const food of editedFoods) {
      if (food.matched_food_id) {
        await addFoodEntry({
          food_id: food.matched_food_id,
          meal_type: mealType,
          quantity: food.estimated_portion,
          serving_unit: food.portion_unit as Parameters<typeof addFoodEntry>[0]["serving_unit"],
          date: today,
          source: "ai_scan",
        });
        addedCount++;
      }
    }

    if (addedCount > 0) {
      toast.success(`${addedCount} food item${addedCount > 1 ? "s" : ""} added to ${mealType}`);
    } else {
      toast.info("No matched foods to add. Please search for the foods manually.");
    }
    setAdding(false);
    setResult(null);
    setImage(null);
    setImageFile(null);
  }

  const updateFood = (index: number, updates: Partial<DetectedFood>) => {
    setEditedFoods((foods) =>
      foods.map((f, i) => (i === index ? { ...f, ...updates } : f))
    );
  };

  const removeFood = (index: number) => {
    setEditedFoods((foods) => foods.filter((_, i) => i !== index));
  };

  const totalCalories = editedFoods.reduce((sum, f) => sum + f.estimated_calories, 0);

  if (analyzing) {
    return (
      <div className="rounded-2xl border bg-card p-8 text-center space-y-6">
        {image && (
          <div className="relative mx-auto h-48 w-full max-w-xs overflow-hidden rounded-xl">
            <img src={image} alt="Food being analyzed" className="h-full w-full object-cover" />
            <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
              <div className="h-1 w-3/4 bg-primary/80 rounded-full animate-pulse" />
            </div>
          </div>
        )}
        <div className="space-y-4">
          <Loader2 className="mx-auto h-8 w-8 animate-spin text-primary" />
          <div className="space-y-2">
            {STEPS.map((s, i) => (
              <div
                key={s}
                className={`ai-step justify-center ${
                  i < step ? "ai-step-done" : i === step ? "ai-step-active" : "ai-step-pending"
                }`}
              >
                {i < step ? (
                  <CheckCircle2 className="h-4 w-4 text-green-500 shrink-0" />
                ) : i === step ? (
                  <Loader2 className="h-4 w-4 animate-spin text-primary shrink-0" />
                ) : (
                  <div className="h-4 w-4 rounded-full border-2 border-muted-foreground/30 shrink-0" />
                )}
                <span>{s}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (result && editedFoods.length > 0) {
    return (
      <div className="space-y-4 animate-slide-up">
        {/* Image preview */}
        {image && (
          <div className="relative h-48 w-full overflow-hidden rounded-2xl">
            <img src={image} alt="Analyzed food" className="h-full w-full object-cover" />
          </div>
        )}

        {/* AI disclaimer */}
        <div className="flex items-start gap-2 rounded-xl bg-amber-50 dark:bg-amber-950 border border-amber-200 dark:border-amber-800 p-3">
          <AlertTriangle className="h-4 w-4 text-amber-500 mt-0.5 shrink-0" />
          <p className="text-xs text-amber-700 dark:text-amber-300">{AI_DISCLAIMER}</p>
        </div>

        {/* Meal selector */}
        <div className="flex items-center gap-3">
          <span className="text-sm font-medium shrink-0">Add to:</span>
          <Select value={mealType} onValueChange={(v) => setMealType(v as MealType)}>
            <SelectTrigger className="flex-1">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {MEAL_OPTIONS.map((m) => (
                <SelectItem key={m.value} value={m.value}>{m.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Detected foods table */}
        <div className="rounded-2xl border bg-card overflow-hidden">
          <div className="border-b bg-muted/50 px-4 py-2">
            <p className="text-sm font-semibold">Detected Foods</p>
          </div>
          <div className="divide-y">
            {editedFoods.map((food, idx) => (
              <div key={idx} className="p-4 space-y-2">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1">
                    <p className="font-medium text-sm">{food.food_name}</p>
                    {food.local_name && (
                      <p className="text-xs text-muted-foreground">{food.local_name}</p>
                    )}
                    <div className="mt-1 flex items-center gap-2">
                      <span className={`text-xs px-1.5 py-0.5 rounded-full ${
                        food.confidence === "high"
                          ? "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300"
                          : food.confidence === "medium"
                          ? "bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-300"
                          : "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300"
                      }`}>
                        {food.confidence} confidence
                      </span>
                      {!food.matched_food_id && (
                        <span className="text-xs text-orange-500">⚠ No DB match</span>
                      )}
                    </div>
                  </div>
                  <button
                    onClick={() => removeFood(idx)}
                    className="text-muted-foreground hover:text-destructive"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <div className="flex items-center gap-3">
                  <Input
                    type="number"
                    value={food.estimated_portion}
                    onChange={(e) => updateFood(idx, { estimated_portion: Number(e.target.value), estimated_calories: Math.round(food.estimated_calories / food.estimated_portion * Number(e.target.value)) })}
                    className="w-20 text-center h-8"
                    min="0.1"
                    step="0.5"
                  />
                  <span className="text-sm text-muted-foreground">{food.portion_unit}</span>
                  <div className="ml-auto">
                    <Input
                      type="number"
                      value={food.estimated_calories}
                      onChange={(e) => updateFood(idx, { estimated_calories: Number(e.target.value) })}
                      className="w-24 text-right h-8 font-semibold"
                    />
                  </div>
                  <span className="text-sm text-muted-foreground shrink-0">kcal</span>
                </div>
              </div>
            ))}
          </div>
          <div className="border-t bg-muted/30 px-4 py-3 flex items-center justify-between">
            <span className="text-sm font-semibold">Estimated Total</span>
            <span className="text-lg font-bold text-primary">{Math.round(totalCalories)} kcal</span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          <Button variant="outline" className="flex-1" onClick={() => { setResult(null); setImage(null); setImageFile(null); }}>
            Scan Again
          </Button>
          <Button className="flex-1" onClick={addAllToDiary} disabled={adding}>
            {adding ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
            Add to Diary
          </Button>
        </div>
      </div>
    );
  }

  if (result && editedFoods.length === 0) {
    return (
      <div className="text-center py-12 space-y-4">
        <p className="text-muted-foreground">No food detected in this image.</p>
        <Button onClick={() => { setResult(null); setImage(null); setImageFile(null); }}>
          Try Another Photo
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Image preview */}
      {image && (
        <div className="relative h-56 w-full overflow-hidden rounded-2xl border">
          <img src={image} alt="Selected food" className="h-full w-full object-cover" />
          <button
            className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-black/60 text-white"
            onClick={() => { setImage(null); setImageFile(null); }}
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Upload / Camera buttons */}
      {!image && (
        <div className="grid grid-cols-2 gap-4">
          <button
            onClick={() => cameraRef.current?.click()}
            className="flex flex-col items-center gap-3 rounded-2xl border-2 border-dashed border-primary/40 bg-primary/5 p-8 transition-colors hover:border-primary hover:bg-primary/10 active:scale-95"
          >
            <Camera className="h-10 w-10 text-primary" />
            <span className="font-semibold">Take Photo</span>
            <span className="text-xs text-muted-foreground">Open camera</span>
          </button>
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex flex-col items-center gap-3 rounded-2xl border-2 border-dashed border-border bg-muted/30 p-8 transition-colors hover:border-muted-foreground/50 active:scale-95"
          >
            <Upload className="h-10 w-10 text-muted-foreground" />
            <span className="font-semibold">Upload Photo</span>
            <span className="text-xs text-muted-foreground">From gallery</span>
          </button>
        </div>
      )}

      <input
        ref={cameraRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
      />
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
      />

      {image && (
        <Button className="w-full h-12 text-base" onClick={analyze}>
          <Camera className="mr-2 h-4 w-4" />
          Analyze Food with AI
        </Button>
      )}

      {/* Info card */}
      <div className="rounded-xl border bg-card p-4">
        <p className="text-sm font-medium mb-2">💡 Tips for better results</p>
        <ul className="text-xs text-muted-foreground space-y-1">
          <li>• Make sure food is clearly visible and well-lit</li>
          <li>• Capture the full plate for complete detection</li>
          <li>• Works best with Indian meals, thalis, and individual dishes</li>
          <li>• Each food item will be identified separately</li>
        </ul>
      </div>
    </div>
  );
}

