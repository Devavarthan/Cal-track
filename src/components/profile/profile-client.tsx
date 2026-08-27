"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { updateProfile } from "@/lib/actions/profile";
import { signOut } from "@/lib/actions/auth";
import { toast } from "sonner";
import { Loader2, LogOut, User, Target, Scale } from "lucide-react";
import type { UserProfile, ActivityLevel, Goal } from "@/types";
import { ACTIVITY_LEVEL_LABELS, GOAL_LABELS, calculateCalorieGoal } from "@/lib/utils/calorie-calculator";
import { ThemeToggle } from "@/components/ui/theme-toggle";

interface ProfileClientProps {
  profile: UserProfile;
}

export function ProfileClient({ profile }: ProfileClientProps) {
  const [saving, setSaving] = useState(false);
  const [name, setName] = useState(profile.name);
  const [age, setAge] = useState(String(profile.age));
  const [weight, setWeight] = useState(String(profile.weight_kg));
  const [goal, setGoal] = useState<Goal>(profile.goal);
  const [activityLevel, setActivityLevel] = useState<ActivityLevel>(profile.activity_level);
  const [calorieGoal, setCalorieGoal] = useState(String(profile.calorie_goal));

  const recalculated = calculateCalorieGoal(
    Number(weight),
    profile.height_cm,
    Number(age),
    profile.gender,
    activityLevel,
    goal
  );

  async function handleSave() {
    setSaving(true);
    const result = await updateProfile({
      name,
      age: Number(age),
      weight_kg: Number(weight),
      goal,
      activity_level: activityLevel,
      calorie_goal: Number(calorieGoal),
    });
    if (!result.success) {
      toast.error(result.error);
    } else {
      toast.success("Profile updated!");
    }
    setSaving(false);
  }

  return (
    <div className="space-y-6">
      {/* Avatar / Name */}
      <div className="rounded-2xl border bg-card p-5 flex items-center gap-4">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary text-primary-foreground text-2xl font-bold">
          {name.charAt(0).toUpperCase()}
        </div>
        <div>
          <p className="font-semibold text-lg">{name}</p>
          <p className="text-sm text-muted-foreground">Goal: {calorieGoal} kcal/day</p>
        </div>
      </div>

      {/* Personal info */}
      <div className="rounded-2xl border bg-card p-5 space-y-4">
        <h3 className="font-semibold flex items-center gap-2"><User className="h-4 w-4" /> Personal Info</h3>
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1.5 col-span-2">
            <Label>Name</Label>
            <Input value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label>Age</Label>
            <Input type="number" value={age} onChange={(e) => setAge(e.target.value)} min="10" max="100" />
          </div>
          <div className="space-y-1.5">
            <Label>Weight (kg)</Label>
            <Input type="number" value={weight} onChange={(e) => setWeight(e.target.value)} step="0.1" />
          </div>
        </div>
      </div>

      {/* Goal settings */}
      <div className="rounded-2xl border bg-card p-5 space-y-4">
        <h3 className="font-semibold flex items-center gap-2"><Target className="h-4 w-4" /> Goal Settings</h3>
        <div className="space-y-1.5">
          <Label>My Goal</Label>
          <Select
            value={goal}
            onValueChange={(v) => {
              const newGoal = v as Goal;
              setGoal(newGoal);
              const newRecalculated = calculateCalorieGoal(
                Number(weight),
                profile.height_cm,
                Number(age),
                profile.gender,
                activityLevel,
                newGoal
              );
              setCalorieGoal(String(newRecalculated.goal_calories));
            }}
          >
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {(Object.keys(GOAL_LABELS) as Goal[]).map((g) => (
                <SelectItem key={g} value={g}>{GOAL_LABELS[g]}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label>Activity Level</Label>
          <Select
            value={activityLevel}
            onValueChange={(v) => {
              const newLevel = v as ActivityLevel;
              setActivityLevel(newLevel);
              const newRecalculated = calculateCalorieGoal(
                Number(weight),
                profile.height_cm,
                Number(age),
                profile.gender,
                newLevel,
                goal
              );
              setCalorieGoal(String(newRecalculated.goal_calories));
            }}
          >
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {(Object.keys(ACTIVITY_LEVEL_LABELS) as ActivityLevel[]).map((a) => (
                <SelectItem key={a} value={a}>{ACTIVITY_LEVEL_LABELS[a]}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Calorie goal */}
      <div className="rounded-2xl border bg-card p-5 space-y-4">
        <h3 className="font-semibold flex items-center gap-2"><Scale className="h-4 w-4" /> Daily Calorie Goal</h3>
        <div className="rounded-xl bg-primary/10 p-3 text-center">
          <p className="text-xs text-muted-foreground">Recommended based on your profile</p>
          <p className="text-2xl font-bold text-primary">{recalculated.goal_calories} kcal</p>
        </div>
        <div className="space-y-1.5">
          <Label>Custom Goal (kcal/day)</Label>
          <Input
            type="number"
            value={calorieGoal}
            onChange={(e) => setCalorieGoal(e.target.value)}
            min="800"
            max="10000"
          />
          <Button variant="outline" size="sm" onClick={() => setCalorieGoal(String(recalculated.goal_calories))}>
            Use Recommended ({recalculated.goal_calories} kcal)
          </Button>
        </div>
      </div>

      {/* App settings */}
      <div className="rounded-2xl border bg-card p-5 space-y-4">
        <h3 className="font-semibold">App Settings</h3>
        <div className="flex items-center justify-between">
          <span className="text-sm">Theme</span>
          <ThemeToggle />
        </div>
      </div>

      {/* Save */}
      <Button className="w-full h-12" onClick={handleSave} disabled={saving}>
        {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        Save Changes
      </Button>

      {/* Sign out */}
      <form action={signOut}>
        <Button type="submit" variant="outline" className="w-full text-destructive border-destructive hover:bg-destructive hover:text-destructive-foreground">
          <LogOut className="mr-2 h-4 w-4" />
          Sign Out
        </Button>
      </form>
    </div>
  );
}

