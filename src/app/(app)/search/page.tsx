import { Metadata } from "next";
import { SearchPageClient } from "@/components/search/search-page-client";
import { getRecentFoods, getFavoriteFoods } from "@/lib/actions/foods";

export const metadata: Metadata = { title: "Search Food" };

export default async function SearchPage() {
  const [recentFoods, favoriteFoods] = await Promise.all([
    getRecentFoods(),
    getFavoriteFoods(),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Search Food</h1>
        <p className="text-sm text-muted-foreground">Find foods to add to your diary</p>
      </div>
      <SearchPageClient recentFoods={recentFoods} favoriteFoods={favoriteFoods} />
    </div>
  );
}
