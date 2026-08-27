import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Camera,
  Search,
  ChartBar,
  Sparkles,
  ArrowRight,
  Utensils,
  ScanBarcode,
  Star,
} from "lucide-react";

const HOW_IT_WORKS = [
  {
    icon: Camera,
    step: "1",
    title: "Snap Your Meal",
    desc: "Take a photo or upload an image of your food — a plate of idli-sambar, a biryani, or anything you're eating.",
  },
  {
    icon: Sparkles,
    step: "2",
    title: "AI Identifies Food",
    desc: "Our AI powered by Google Gemini recognizes multiple Indian dishes in one photo with portion estimates.",
  },
  {
    icon: Utensils,
    step: "3",
    title: "Review Calories",
    desc: "See each food item with estimated calories. Edit portions, remove or add items before confirming.",
  },
  {
    icon: ChartBar,
    step: "4",
    title: "Track Your Day",
    desc: "Calories are added to your diary automatically. See how many calories remain for the day at a glance.",
  },
];

const FEATURES = [
  {
    icon: Camera,
    title: "AI Food Scanner",
    desc: "Identify Indian dishes instantly with a photo",
    color: "text-amber-500",
    bg: "bg-amber-50 dark:bg-amber-950",
  },
  {
    icon: Search,
    title: "Indian Food Database",
    desc: "250+ Indian foods from all regions",
    color: "text-emerald-500",
    bg: "bg-emerald-50 dark:bg-emerald-950",
  },
  {
    icon: ScanBarcode,
    title: "Barcode Scanner",
    desc: "Scan packaged food labels instantly",
    color: "text-blue-500",
    bg: "bg-blue-50 dark:bg-blue-950",
  },
  {
    icon: ChartBar,
    title: "Calorie History",
    desc: "Weekly and monthly calorie charts",
    color: "text-purple-500",
    bg: "bg-purple-50 dark:bg-purple-950",
  },
  {
    icon: Utensils,
    title: "Recipe Calculator",
    desc: "Calculate calories for homemade recipes",
    color: "text-rose-500",
    bg: "bg-rose-50 dark:bg-rose-950",
  },
  {
    icon: Star,
    title: "Indian Portions",
    desc: "Katori, idli, dosa — natural Indian measures",
    color: "text-orange-500",
    bg: "bg-orange-50 dark:bg-orange-950",
  },
];

const INDIAN_FOODS = [
  "Idli", "Dosa", "Sambar", "Biryani", "Chapati", "Dal",
  "Rajma", "Chole", "Paneer", "Poriyal", "Rasam", "Upma",
  "Pongal", "Vada", "Avial", "Khichdi", "Paratha", "Kootu",
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 border-b bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground font-bold text-sm">
              K
            </div>
            <span className="font-bold text-lg">KaloriQ</span>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/login">
              <Button variant="ghost" size="sm">Sign In</Button>
            </Link>
            <Link href="/signup">
              <Button size="sm">Get Started</Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative overflow-hidden px-4 py-20 text-center md:py-32">
        <div className="absolute inset-0 -z-10 overflow-hidden">
          <div className="absolute -top-40 left-1/2 h-80 w-80 -translate-x-1/2 rounded-full bg-primary/10 blur-3xl" />
          <div className="absolute -bottom-20 right-0 h-60 w-60 rounded-full bg-accent/10 blur-3xl" />
        </div>

        <div className="mx-auto max-w-3xl">
          <Badge className="mb-6 bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200 border-amber-200 dark:border-amber-700">
            🇮🇳 Built for Indian Food
          </Badge>

          <h1 className="mb-6 text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl">
            Track Your Calories{" "}
            <span className="bg-gradient-to-r from-amber-500 to-orange-500 bg-clip-text text-transparent">
              Smarter
            </span>
          </h1>

          <p className="mb-10 text-lg text-muted-foreground sm:text-xl">
            Take a photo of your meal, let AI identify the food, estimate the
            calories, and add it to your daily calorie tracker — specially
            designed for Indian cuisine.
          </p>

          <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
            <Link href="/signup">
              <Button size="lg" className="h-12 px-8 text-base">
                Start Tracking Free
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
            <Link href="/scan">
              <Button size="lg" variant="outline" className="h-12 px-8 text-base">
                <Camera className="mr-2 h-4 w-4" />
                Scan a Meal
              </Button>
            </Link>
          </div>

          {/* Flow diagram */}
          <div className="mt-14 flex items-center justify-center gap-2 text-sm text-muted-foreground flex-wrap">
            {["📷 Photo", "→", "🤖 AI Recognition", "→", "🔢 Calories", "→", "📔 Food Diary"].map(
              (item, i) => (
                <span
                  key={i}
                  className={
                    item === "→"
                      ? "text-muted-foreground/50"
                      : "rounded-lg bg-muted px-3 py-1.5 font-medium text-foreground"
                  }
                >
                  {item}
                </span>
              )
            )}
          </div>
        </div>
      </section>

      {/* Indian Food Scroll */}
      <section className="border-y bg-muted/30 py-6 overflow-hidden">
        <div className="flex gap-3 animate-none">
          <div className="flex gap-3 whitespace-nowrap">
            {[...INDIAN_FOODS, ...INDIAN_FOODS].map((food, i) => (
              <span
                key={i}
                className="cuisine-tag shrink-0"
              >
                {food}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="px-4 py-20">
        <div className="mx-auto max-w-5xl">
          <div className="mb-12 text-center">
            <h2 className="text-3xl font-bold">How It Works</h2>
            <p className="mt-2 text-muted-foreground">
              From photo to calorie entry in under 10 seconds
            </p>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {HOW_IT_WORKS.map((step) => (
              <div
                key={step.step}
                className="relative rounded-2xl border bg-card p-6 shadow-sm"
              >
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
                  <step.icon className="h-6 w-6 text-primary" />
                </div>
                <div className="absolute right-4 top-4 text-4xl font-bold text-muted-foreground/20">
                  {step.step}
                </div>
                <h3 className="mb-2 font-semibold">{step.title}</h3>
                <p className="text-sm text-muted-foreground">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="bg-muted/30 px-4 py-20">
        <div className="mx-auto max-w-5xl">
          <div className="mb-12 text-center">
            <h2 className="text-3xl font-bold">Everything You Need</h2>
            <p className="mt-2 text-muted-foreground">
              Focused on one thing — tracking your calories simply
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((feature) => (
              <div
                key={feature.title}
                className="rounded-2xl border bg-card p-6 shadow-sm"
              >
                <div className={`mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl ${feature.bg}`}>
                  <feature.icon className={`h-5 w-5 ${feature.color}`} />
                </div>
                <h3 className="mb-1 font-semibold">{feature.title}</h3>
                <p className="text-sm text-muted-foreground">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-4 py-20 text-center">
        <div className="mx-auto max-w-xl">
          <h2 className="mb-4 text-3xl font-bold">
            Start Tracking Today
          </h2>
          <p className="mb-8 text-muted-foreground">
            Free to use. No credit card required. Built for Indian meals.
          </p>
          <Link href="/signup">
            <Button size="lg" className="h-12 px-10 text-base">
              Create Free Account
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t px-4 py-8 text-center text-sm text-muted-foreground">
        <p>
          © {new Date().getFullYear()} KaloriQ. Calorie estimates are approximate
          and for informational purposes only.
        </p>
      </footer>
    </div>
  );
}
