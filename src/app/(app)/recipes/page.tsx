import { Metadata } from "next";
import { RecipesClient } from "@/components/recipes/recipes-client";

export const metadata: Metadata = { title: "Recipe Calculator" };

export default function RecipesPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Recipe Calculator</h1>
        <p className="text-sm text-muted-foreground">Calculate calories for your homemade recipes</p>
      </div>
      <RecipesClient />
    </div>
  );
}

