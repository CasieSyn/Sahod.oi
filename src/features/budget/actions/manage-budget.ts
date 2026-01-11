"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import type { Budget } from "@/types";

const UpdateBudgetSchema = z.object({
  needs_percentage: z.number().min(0).max(100),
  wants_percentage: z.number().min(0).max(100),
  savings_percentage: z.number().min(0).max(100),
}).refine(
  (data) => data.needs_percentage + data.wants_percentage + data.savings_percentage === 100,
  { message: "Percentages must add up to 100%" }
);

export async function getOrCreateBudget(): Promise<Budget | null> {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return null;
  }

  // Try to get existing active budget
  const { data: existingBudget } = await supabase
    .from("budgets")
    .select("*")
    .eq("user_id", user.id)
    .eq("is_active", true)
    .single();

  if (existingBudget) {
    return existingBudget as Budget;
  }

  // Create default 50/30/20 budget
  const { data: newBudget, error } = await supabase
    .from("budgets")
    .insert({
      user_id: user.id,
      name: "My Budget",
      needs_percentage: 50,
      wants_percentage: 30,
      savings_percentage: 20,
      is_active: true,
    })
    .select()
    .single();

  if (error) {
    console.error("Error creating budget:", error);
    return null;
  }

  return newBudget as Budget;
}

export async function updateBudgetPercentages(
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

  const budgetId = formData.get("budget_id") as string;
  const rawData = {
    needs_percentage: Number(formData.get("needs_percentage")),
    wants_percentage: Number(formData.get("wants_percentage")),
    savings_percentage: Number(formData.get("savings_percentage")),
  };

  const validatedFields = UpdateBudgetSchema.safeParse(rawData);

  if (!validatedFields.success) {
    return { error: validatedFields.error.issues[0].message };
  }

  const { error } = await supabase
    .from("budgets")
    .update({
      needs_percentage: validatedFields.data.needs_percentage,
      wants_percentage: validatedFields.data.wants_percentage,
      savings_percentage: validatedFields.data.savings_percentage,
      updated_at: new Date().toISOString(),
    })
    .eq("id", budgetId)
    .eq("user_id", user.id);

  if (error) {
    return { error: "Failed to update budget" };
  }

  revalidatePath("/budget");
  return { success: true };
}
