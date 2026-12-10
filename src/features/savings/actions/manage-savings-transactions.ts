"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { savingsTransactionSchema, validateFormData } from "@/lib/validations";
import type { SavingsTransaction } from "@/types";

// Postgres / PostgREST error codes we give a friendlier message for
const CHECK_VIOLATION = "23514"; // raised by the balance trigger
const TABLE_MISSING = ["42P01", "PGRST205"]; // migration not run yet

const NOT_SET_UP =
  "Savings history isn't set up yet. Run the add-savings-transactions migration first.";

export async function getSavingsTransactions(): Promise<{
  transactions: SavingsTransaction[];
  /** True when the savings_transactions table has not been created yet */
  setupNeeded: boolean;
}> {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { transactions: [], setupNeeded: false };
  }

  const { data, error } = await supabase
    .from("savings_transactions")
    .select("*")
    .eq("user_id", user.id)
    .order("date", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(500);

  if (error) {
    // Migration not run yet: an expected state, the page shows a notice
    if (TABLE_MISSING.includes(error.code)) {
      return { transactions: [], setupNeeded: true };
    }
    console.error("Error fetching savings transactions:", error.message);
    return { transactions: [], setupNeeded: false };
  }

  // DECIMAL columns can arrive as strings; the UI does maths on them
  const transactions = (data || []).map((row) => ({
    ...row,
    amount: Number(row.amount),
  })) as SavingsTransaction[];

  return { transactions, setupNeeded: false };
}

export async function addSavingsTransaction(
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

  const validated = validateFormData(savingsTransactionSchema, formData);

  if (!validated.success) {
    return { error: Object.values(validated.errors)[0] };
  }

  const { savings_card_id, type, amount, note, date } = validated.data;

  // The goal must exist and belong to this user
  const { data: card } = await supabase
    .from("savings_cards")
    .select("id, current_amount")
    .eq("id", savings_card_id)
    .eq("user_id", user.id)
    .maybeSingle();

  if (!card) {
    return { error: "Savings goal not found" };
  }

  // Friendly early check. The database trigger enforces the same rule, so a
  // second request racing this one still cannot overdraw the goal.
  if (type === "withdrawal" && amount > Number(card.current_amount)) {
    return { error: "You can't withdraw more than the amount saved" };
  }

  const { error } = await supabase.from("savings_transactions").insert({
    user_id: user.id,
    savings_card_id,
    type,
    amount,
    note: note || null,
    date,
  });

  if (error) {
    console.error("Error adding savings transaction:", error.message);
    if (error.code === CHECK_VIOLATION) {
      return { error: "You can't withdraw more than the amount saved" };
    }
    if (TABLE_MISSING.includes(error.code)) {
      return { error: NOT_SET_UP };
    }
    return { error: "Failed to save the transaction" };
  }

  revalidatePath("/savings");
  return { success: true };
}

export async function deleteSavingsTransaction(
  transactionId: string
): Promise<{ success: true } | { error: string }> {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/login");
  }

  if (typeof transactionId !== "string" || !transactionId) {
    return { error: "Transaction ID is required" };
  }

  const { error } = await supabase
    .from("savings_transactions")
    .delete()
    .eq("id", transactionId)
    .eq("user_id", user.id);

  if (error) {
    console.error("Error deleting savings transaction:", error.message);
    if (error.code === CHECK_VIOLATION) {
      // Removing this deposit would leave later withdrawals uncovered
      return {
        error: "Can't delete this deposit: the goal's balance would go below zero",
      };
    }
    return { error: "Failed to delete the transaction" };
  }

  revalidatePath("/savings");
  return { success: true };
}
