"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem, RadioGroupCardItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { createProfile } from "@/lib/actions/profile";
import { toast } from "sonner";
import { Loader2, ArrowRight, ArrowLeft, Target, Flame, Scale } from "lucide-react";
import { useRouter } from "next/navigation";
import type { ActivityLevel, Goal, Gender, UnitSystem } from "@/types";
import { ACTIVITY_LEVEL_LABELS, GOAL_LABELS } from "@/lib/utils/calorie-calculator";

const schema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  age: z.coerce.number().min(10, "Minimum age is 10").max(100, "Maximum age is 100"),
  gender: z.enum(["male", "female", "other"] as const),
  unit_system: z.enum(["metric", "imperial"] as const),
  height_cm: z.coerce.number().min(100).max(250).optional(),
  height_ft: z.coerce.number().min(3).max(8).optional(),
  height_in: z.coerce.number().min(0).max(11).optional(),
  weight_kg: z.coerce.number().min(30).max(300).optional(),
  weight_lb: z.coerce.number().min(60).max(600).optional(),
  target_weight_kg: z.coerce.number().min(30).max(300).optional(),
  target_weight_lb: z.coerce.number().min(60).max(600).optional(),
  activity_level: z.enum(["sedentary", "lightly_active", "moderately_active", "very_active", "extremely_active"] as const),
  goal: z.enum(["lose_weight", "maintain_weight", "gain_weight"] as const),
});

type OnboardingFormValues = z.infer<typeof schema>;

export default function OnboardingPage() {
  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const router = useRouter();

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
    trigger,
  } = useForm<OnboardingFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      age: 25,
      gender: "male",
      unit_system: "metric",
      height_cm: 170,
      height_ft: 5,
      height_in: 7,
      weight_kg: 70,
      weight_lb: 154,
      target_weight_kg: 65,
      target_weight_lb: 143,
      activity_level: "moderately_active",
      goal: "maintain_weight",
    },
  });

  const gender = watch("gender");
  const unitSystem = watch("unit_system");
  const watchGoal = watch("goal");

  async function nextStep() {
    let fieldsToValidate: (keyof OnboardingFormValues)[] = [];
    if (step === 1) {
      fieldsToValidate = ["name", "age", "gender"];
    } else if (step === 2) {
      fieldsToValidate =
        unitSystem === "metric"
          ? ["height_cm", "weight_kg", "target_weight_kg"]
          : ["height_ft", "height_in", "weight_lb", "target_weight_lb"];
    } else if (step === 3) {
      fieldsToValidate = ["activity_level", "goal"];
    }

    const isValid = await trigger(fieldsToValidate);
    if (isValid) {
      setStep((s) => s + 1);
    }
  }

  function prevStep() {
    setStep((s) => s - 1);
  }

  async function onSubmit(values: OnboardingFormValues) {
    setSubmitting(true);
    const result = await createProfile({
      name: values.name,
      age: values.age,
      gender: values.gender as Gender,
      activity_level: values.activity_level as ActivityLevel,
      goal: values.goal as Goal,
      unit_system: values.unit_system as UnitSystem,
      height_cm: values.height_cm,
      height_ft: values.height_ft,
      height_in: values.height_in,
      weight_kg: values.weight_kg,
      weight_lb: values.weight_lb,
      target_weight_kg: values.target_weight_kg,
      target_weight_lb: values.target_weight_lb,
    });

    if (!result.success) {
      toast.error(result.error);
    } else {
      toast.success("Welcome to KaloriQ!");
      router.push("/dashboard");
    }
    setSubmitting(false);
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/30 px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground text-xl font-bold">
            K
          </div>
          <h1 className="text-2xl font-bold">Let&apos;s get to know you</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Step {step} of 3
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="rounded-2xl border bg-card p-6 shadow-sm space-y-6">
          {step === 1 && (
            <div className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="name">What should we call you?</Label>
                <Input id="name" placeholder="Your name" {...register("name")} />
                {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="age">Age</Label>
                <Input type="number" id="age" {...register("age")} />
                {errors.age && <p className="text-xs text-destructive">{errors.age.message}</p>}
              </div>

              <div className="space-y-1.5">
                <Label>Gender</Label>
                <RadioGroup
                  value={gender}
                  onValueChange={(v) => setValue("gender", v as Gender)}
                  className="grid grid-cols-3 gap-2"
                >
                  {["male", "female", "other"].map((g) => (
                    <RadioGroupCardItem key={g} value={g} id={g} className="capitalize">
                      <span>{g}</span>
                    </RadioGroupCardItem>
                  ))}
                </RadioGroup>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div className="space-y-1.5">
                <Label>Units Preference</Label>
                <RadioGroup
                  value={unitSystem}
                  onValueChange={(v) => setValue("unit_system", v as UnitSystem)}
                  className="grid grid-cols-2 gap-2"
                >
                  <RadioGroupCardItem value="metric" id="metric">
                    <span>Metric (kg, cm)</span>
                  </RadioGroupCardItem>
                  <RadioGroupCardItem value="imperial" id="imperial">
                    <span>Imperial (lb, ft/in)</span>
                  </RadioGroupCardItem>
                </RadioGroup>
              </div>

              {unitSystem === "metric" ? (
                <>
                  <div className="space-y-1.5">
                    <Label htmlFor="height_cm">Height (cm)</Label>
                    <Input type="number" id="height_cm" {...register("height_cm")} />
                    {errors.height_cm && <p className="text-xs text-destructive">{errors.height_cm.message}</p>}
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="weight_kg">Current Weight (kg)</Label>
                    <Input type="number" id="weight_kg" step="0.1" {...register("weight_kg")} />
                    {errors.weight_kg && <p className="text-xs text-destructive">{errors.weight_kg.message}</p>}
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="target_weight_kg">Target Weight (kg)</Label>
                    <Input type="number" id="target_weight_kg" step="0.1" {...register("target_weight_kg")} />
                    {errors.target_weight_kg && <p className="text-xs text-destructive">{errors.target_weight_kg.message}</p>}
                  </div>
                </>
              ) : (
                <>
                  <div className="space-y-1.5">
                    <Label>Height</Label>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <Input type="number" placeholder="ft" {...register("height_ft")} />
                        {errors.height_ft && <p className="text-xs text-destructive">{errors.height_ft.message}</p>}
                      </div>
                      <div>
                        <Input type="number" placeholder="in" {...register("height_in")} />
                        {errors.height_in && <p className="text-xs text-destructive">{errors.height_in.message}</p>}
                      </div>
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="weight_lb">Current Weight (lb)</Label>
                    <Input type="number" id="weight_lb" {...register("weight_lb")} />
                    {errors.weight_lb && <p className="text-xs text-destructive">{errors.weight_lb.message}</p>}
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="target_weight_lb">Target Weight (lb)</Label>
                    <Input type="number" id="target_weight_lb" {...register("target_weight_lb")} />
                    {errors.target_weight_lb && <p className="text-xs text-destructive">{errors.target_weight_lb.message}</p>}
                  </div>
                </>
              )}
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <div className="space-y-1.5">
                <Label>What is your goal?</Label>
                <Select
                  defaultValue={watchGoal}
                  onValueChange={(v) => setValue("goal", v as Goal)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {(Object.keys(GOAL_LABELS) as Goal[]).map((g) => (
                      <SelectItem key={g} value={g}>
                        {GOAL_LABELS[g]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label>Activity Level</Label>
                <Select
                  defaultValue="moderately_active"
                  onValueChange={(v) => setValue("activity_level", v as ActivityLevel)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {(Object.keys(ACTIVITY_LEVEL_LABELS) as ActivityLevel[]).map((a) => (
                      <SelectItem key={a} value={a}>
                        {ACTIVITY_LEVEL_LABELS[a]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}

          {/* Navigation Buttons */}
          <div className="flex gap-3">
            {step > 1 && (
              <Button type="button" variant="outline" onClick={prevStep} className="flex-1 h-12">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back
              </Button>
            )}
            {step < 3 ? (
              <Button type="button" onClick={nextStep} className="flex-1 h-12">
                Next
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            ) : (
              <Button type="submit" className="flex-1 h-12" disabled={submitting}>
                {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Complete Setup
              </Button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}

