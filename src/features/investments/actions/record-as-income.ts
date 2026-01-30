"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { recordAsIncomeSchema, validateFormData } from "@/lib/validations";

export async function recordInvestmentAsIncome(
  prevState: { error?: string; success?: boolean; fieldErrors?: Record<string, string> } | null,
  formData: FormData
) {
  try {
    const supabase = await createClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return { error: "Not authenticated. Please log in again." };
    }

    // Validate input
    const validation = validateFormData(recordAsIncomeSchema, formData);
    if (!validation.success) {
      return { fieldErrors: validation.errors };
    }

    // Verify investment exists and belongs to user
    const { data: investment } = await supabase
      .from("investments")
      .select("id, name, user_id")
      .eq("id", validation.data.investment_id)
      .single();

    if (!investment || investment.user_id !== user.id) {
      return { error: "Investment not found or access denied." };
    }

    // Create pay_record with investment_id link
    const recordData = {
      user_id: user.id,
      investment_id: validation.data.investment_id,
      amount: validation.data.amount,
      type: "income" as const,
      category_id: validation.data.category_id || null,
      description: validation.data.description || `Income from ${investment.name}`,
      date: validation.data.date,
    };

    const { error } = await supabase.from("pay_records").insert(recordData);

    if (error) {
      console.error("Error creating income record:", error);
      return { error: `Failed to create income record: ${error.message}` };
    }

    revalidatePath("/records");
    revalidatePath("/investments");
    revalidatePath("/dashboard");
    return { success: true };
  } catch (error) {
    console.error("Unexpected error:", error);
    return { error: "An unexpected error occurred. Please try again." };
  }
}
