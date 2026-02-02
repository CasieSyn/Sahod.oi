"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function createQuickExpense(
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

  // Parse form data
  const budgetId = formData.get("budget_id") as string;
  const budgetType = formData.get("budget_type") as "needs" | "wants" | "savings";
  const amountStr = formData.get("amount") as string;
  const description = formData.get("description") as string;
  const date = formData.get("date") as string;

  // Validate
  if (!budgetId || !budgetType || !amountStr || !date) {
    return { error: "Missing required fields" };
  }

  const amount = parseFloat(amountStr);
  if (isNaN(amount) || amount <= 0) {
    return { error: "Amount must be greater than 0" };
  }

  // Type label for category name
  const typeLabels = {
    needs: "Needs",
    wants: "Wants",
    savings: "Savings",
  };

  // 1. Find or create a default budget category for this type
  const defaultCategoryName = `General ${typeLabels[budgetType]}`;

  let budgetCategoryId: string;

  const { data: existingBudgetCategory } = await supabase
    .from("budget_categories")
    .select("id")
    .eq("budget_id", budgetId)
    .eq("user_id", user.id)
    .eq("type", budgetType)
    .eq("name", defaultCategoryName)
    .limit(1);

  if (existingBudgetCategory && existingBudgetCategory.length > 0) {
    budgetCategoryId = existingBudgetCategory[0].id;
  } else {
    // Create the default budget category
    const { data: newBudgetCategory, error: createCatError } = await supabase
      .from("budget_categories")
      .insert({
        budget_id: budgetId,
        user_id: user.id,
        name: defaultCategoryName,
        type: budgetType,
        percentage: 100, // Default to 100% of this type
        color: budgetType === "needs" ? "#3b82f6" : budgetType === "wants" ? "#f59e0b" : "#10b981",
      })
      .select("id")
      .single();

    if (createCatError || !newBudgetCategory) {
      console.error("Error creating budget category:", createCatError);
      return { error: "Failed to create expense category" };
    }

    budgetCategoryId = newBudgetCategory.id;
  }

  // 2. Find or create a pay category for this budget category
  const payCategoryName = defaultCategoryName;

  let payCategoryId: string;

  // Check if there's an existing linked pay category
  const { data: existingLink } = await supabase
    .from("budget_category_links")
    .select("pay_category_id")
    .eq("budget_category_id", budgetCategoryId)
    .eq("user_id", user.id)
    .limit(1);

  if (existingLink && existingLink.length > 0) {
    payCategoryId = existingLink[0].pay_category_id;
  } else {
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
          color: budgetType === "needs" ? "#3b82f6" : budgetType === "wants" ? "#f59e0b" : "#10b981",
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
    await supabase
      .from("budget_category_links")
      .insert({
        budget_category_id: budgetCategoryId,
        pay_category_id: payCategoryId,
        user_id: user.id,
      });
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
