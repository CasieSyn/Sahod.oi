"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { budgetExpenseSchema, validateFormData } from "@/lib/validations";

export async function createBudgetExpense(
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

  const validated = validateFormData(budgetExpenseSchema, formData);

  if (!validated.success) {
    const firstError = Object.values(validated.errors)[0];
    return { error: firstError };
  }

  const { budget_category_id, amount, description, date } = validated.data;

  // 1. Get the budget category to get its name and type
  const { data: budgetCategory, error: categoryError } = await supabase
    .from("budget_categories")
    .select("id, name, type")
    .eq("id", budget_category_id)
    .eq("user_id", user.id)
    .single();

  if (categoryError || !budgetCategory) {
    return { error: "Budget category not found" };
  }

  // 2. Find or create a pay category for this budget category
  // First, check if there's an existing linked pay category
  const { data: existingLink } = await supabase
    .from("budget_category_links")
    .select("pay_category_id")
    .eq("budget_category_id", budget_category_id)
    .eq("user_id", user.id)
    .limit(1);

  let payCategoryId: string;

  if (existingLink && existingLink.length > 0) {
    // Use the existing linked pay category
    payCategoryId = existingLink[0].pay_category_id;
  } else {
    // Create a new pay category for this budget category
    const payCategoryName = `${budgetCategory.name}`;

    // Check if a pay category with this name already exists
    const { data: existingPayCategory } = await supabase
      .from("categories")
      .select("id")
      .eq("user_id", user.id)
      .eq("name", payCategoryName)
      .eq("type", "deduction")
      .limit(1);

    if (existingPayCategory && existingPayCategory.length > 0) {
      payCategoryId = existingPayCategory[0].id;
    } else {
      // Create the pay category
      const { data: newPayCategory, error: createError } = await supabase
        .from("categories")
        .insert({
          user_id: user.id,
          name: payCategoryName,
          type: "deduction",
          color: "#6b7280", // Gray color
        })
        .select("id")
        .single();

      if (createError || !newPayCategory) {
        console.error("Error creating pay category:", createError);
        return { error: "Failed to create expense category" };
      }

      payCategoryId = newPayCategory.id;
    }

    // Create the link between pay category and budget category
    const { error: linkError } = await supabase
      .from("budget_category_links")
      .insert({
        budget_category_id: budget_category_id,
        pay_category_id: payCategoryId,
        user_id: user.id,
      });

    if (linkError) {
      console.error("Error creating budget category link:", linkError);
      // Continue anyway - the expense will still be created
    }
  }

  // 3. Create the pay_record (expense/deduction)
  const { error: recordError } = await supabase.from("pay_records").insert({
    user_id: user.id,
    category_id: payCategoryId,
    amount: amount,
    type: "deduction",
    description: description || null,
    date: date,
  });

  if (recordError) {
    console.error("Error creating expense record:", recordError);
    return { error: "Failed to create expense" };
  }

  revalidatePath("/budget");
  revalidatePath("/records");
  revalidatePath("/dashboard");

  return { success: true };
}
