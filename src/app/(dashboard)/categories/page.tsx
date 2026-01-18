import { createClient } from "@/lib/supabase/server";
import { Header } from "@/components/layout/header";
import { CategoriesManager } from "@/features/categories/components/categories-manager";
import type { Category } from "@/types";

async function getCategoriesData() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return null;
  }

  const { data: categories } = await supabase
    .from("categories")
    .select("*")
    .eq("user_id", user.id)
    .order("type")
    .order("name");

  return {
    categories: (categories || []) as Category[],
  };
}

export default async function CategoriesPage() {
  const data = await getCategoriesData();

  if (!data) {
    return null;
  }

  return (
    <div className="flex-1 bg-gradient-to-br from-emerald-light/20 via-background to-navy-light/20">
      <Header title="Categories" />
      <div className="flex-1 space-y-6 p-6 lg:p-10">
        <div>
          <h2 className="text-lg font-semibold">Manage Categories</h2>
          <p className="text-sm text-muted-foreground">
            Create and organize categories for your pay records
          </p>
        </div>

        <CategoriesManager categories={data.categories} />
      </div>
    </div>
  );
}
