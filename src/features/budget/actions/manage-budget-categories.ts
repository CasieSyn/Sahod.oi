"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import type { BudgetCategory } from "@/types";

const CreateCategorySchema = z.object({
  budget_id: z.string().uuid(),
  name: z.string().min(1, "Name is required").max(50),
  type: z.enum(["needs", "wants", "savings"]),
  percentage: z.number().min(0).max(100),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/, "Invalid color format"),
});

const UpdateCategorySchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1, "Name is required").max(50),
  percentage: z.number().min(0).max(100),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/, "Invalid color format"),
});

export async function getBudgetCategories(budgetId: string): Promise<BudgetCategory[]> {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return [];
  }

  const { data: categories, error } = await supabase
    .from("budget_categories")
    .select("*")
    .eq("budget_id", budgetId)
    .eq("user_id", user.id)
    .order("created_at", { ascending: true });

  if (error) {
    console.error("Error fetching budget categories:", error);
    return [];
  }

  return categories as BudgetCategory[];
}

export async function createBudgetCategory(
  prevState: { error?: string; success?: boolean } | null,
  formData: FormData
) {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/login");
  }

  const rawData = {
    budget_id: formData.get("budget_id") as string,
    name: formData.get("name") as string,
    type: formData.get("type") as "needs" | "wants" | "savings",
    percentage: Number(formData.get("percentage")),
    color: formData.get("color") as string,
  };

  const validatedFields = CreateCategorySchema.safeParse(rawData);

  if (!validatedFields.success) {
    return { error: validatedFields.error.issues[0].message };
  }

  const { error } = await supabase.from("budget_categories").insert({
    user_id: user.id,
    budget_id: validatedFields.data.budget_id,
    name: validatedFields.data.name,
    type: validatedFields.data.type,
    percentage: validatedFields.data.percentage,
    color: validatedFields.data.color,
  });

  if (error) {
    console.error("Error creating budget category:", error);
    return { error: "Failed to create sub-budget" };
  }

  revalidatePath("/budget");
  return { success: true };
}

export async function updateBudgetCategory(
  prevState: { error?: string; success?: boolean } | null,
  formData: FormData
) {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/login");
  }

  const rawData = {
    id: formData.get("id") as string,
    name: formData.get("name") as string,
    percentage: Number(formData.get("percentage")),
    color: formData.get("color") as string,
  };

  const validatedFields = UpdateCategorySchema.safeParse(rawData);

  if (!validatedFields.success) {
    return { error: validatedFields.error.issues[0].message };
  }

  const { error } = await supabase
    .from("budget_categories")
    .update({
      name: validatedFields.data.name,
      percentage: validatedFields.data.percentage,
      color: validatedFields.data.color,
      updated_at: new Date().toISOString(),
    })
    .eq("id", validatedFields.data.id)
    .eq("user_id", user.id);

  if (error) {
    return { error: "Failed to update sub-budget" };
  }

  revalidatePath("/budget");
  return { success: true };
}

export async function deleteBudgetCategory(categoryId: string) {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/login");
  }

  const { error } = await supabase
    .from("budget_categories")
    .delete()
    .eq("id", categoryId)
    .eq("user_id", user.id);

  if (error) {
    return { error: "Failed to delete sub-budget" };
  }

  revalidatePath("/budget");
  return { success: true };
}
