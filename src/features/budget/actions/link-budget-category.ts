"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { BudgetCategoryLink } from "@/types";

export async function getBudgetCategoryLinks(budgetCategoryId: string): Promise<BudgetCategoryLink[]> {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return [];
  }

  const { data: links, error } = await supabase
    .from("budget_category_links")
    .select("*")
    .eq("budget_category_id", budgetCategoryId)
    .eq("user_id", user.id);

  if (error) {
    console.error("Error fetching budget category links:", error);
    return [];
  }

  return links as BudgetCategoryLink[];
}

export async function getAllBudgetCategoryLinks(budgetId: string): Promise<BudgetCategoryLink[]> {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return [];
  }

  // Get all budget categories for this budget
  const { data: categories } = await supabase
    .from("budget_categories")
    .select("id")
    .eq("budget_id", budgetId)
    .eq("user_id", user.id);

  if (!categories || categories.length === 0) {
    return [];
  }

  const categoryIds = categories.map((c) => c.id);

  const { data: links, error } = await supabase
    .from("budget_category_links")
    .select("*")
    .in("budget_category_id", categoryIds)
    .eq("user_id", user.id);

  if (error) {
    console.error("Error fetching budget category links:", error);
    return [];
  }

  return links as BudgetCategoryLink[];
}

export async function linkPayCategory(budgetCategoryId: string, payCategoryId: string) {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/login");
  }

  // Check if link already exists
  const { data: existingLink } = await supabase
    .from("budget_category_links")
    .select("id")
    .eq("budget_category_id", budgetCategoryId)
    .eq("pay_category_id", payCategoryId)
    .eq("user_id", user.id)
    .single();

  if (existingLink) {
    return { error: "Category is already linked" };
  }

  const { error } = await supabase.from("budget_category_links").insert({
    budget_category_id: budgetCategoryId,
    pay_category_id: payCategoryId,
    user_id: user.id,
  });

  if (error) {
    console.error("Error linking category:", error);
    return { error: "Failed to link category" };
  }

  revalidatePath("/budget");
  return { success: true };
}

export async function unlinkPayCategory(budgetCategoryId: string, payCategoryId: string) {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/login");
  }

  const { error } = await supabase
    .from("budget_category_links")
    .delete()
    .eq("budget_category_id", budgetCategoryId)
    .eq("pay_category_id", payCategoryId)
    .eq("user_id", user.id);

  if (error) {
    return { error: "Failed to unlink category" };
  }

  revalidatePath("/budget");
  return { success: true };
}
