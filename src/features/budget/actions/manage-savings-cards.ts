"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { savingsCardSchema, validateFormData } from "@/lib/validations";
import type { SavingsCard } from "@/types";

export async function getSavingsCards(): Promise<SavingsCard[]> {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return [];
  }

  const { data, error } = await supabase
    .from("savings_cards")
    .select("*")
    .eq("user_id", user.id)
    .order("display_order", { ascending: true });

  if (error) {
    console.error("Error fetching savings cards:", error);
    return [];
  }

  // DECIMAL columns can arrive as strings; the UI does maths on them
  return (data || []).map((row) => ({
    ...row,
    current_amount: Number(row.current_amount),
    target_amount: row.target_amount === null ? null : Number(row.target_amount),
  })) as SavingsCard[];
}

export async function createSavingsCard(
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

  const validated = validateFormData(savingsCardSchema, formData);

  if (!validated.success) {
    const firstError = Object.values(validated.errors)[0];
    return { error: firstError };
  }

  // Get the current max display_order
  const { data: existingCards } = await supabase
    .from("savings_cards")
    .select("display_order")
    .eq("user_id", user.id)
    .order("display_order", { ascending: false })
    .limit(1);

  const nextOrder = existingCards && existingCards.length > 0
    ? (existingCards[0].display_order || 0) + 1
    : 0;

  // The balance is owned by the history (savings_transactions): a database
  // trigger recomputes current_amount from it. So the card starts at 0 and
  // the starting amount goes in as an "Opening balance" deposit.
  const startingAmount = validated.data.current_amount;

  const { data: newCard, error } = await supabase
    .from("savings_cards")
    .insert({
      user_id: user.id,
      title: validated.data.title,
      current_amount: 0,
      target_amount: validated.data.target_amount || null,
      color: validated.data.color,
      display_order: nextOrder,
    })
    .select("id")
    .single();

  if (error || !newCard) {
    console.error("Error creating savings card:", error);
    return { error: "Failed to create savings card" };
  }

  if (startingAmount > 0) {
    const { error: openingError } = await supabase.from("savings_transactions").insert({
      user_id: user.id,
      savings_card_id: newCard.id,
      type: "deposit",
      amount: startingAmount,
      note: "Opening balance",
      // Today in Philippine time as yyyy-MM-dd (the server may run in UTC)
      date: new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Manila" }).format(new Date()),
    });

    if (openingError) {
      console.error("Error creating opening balance:", openingError.message);

      if (["42P01", "PGRST205"].includes(openingError.code)) {
        // History table not created yet (migration not run): store the amount
        // on the card as before. The migration's backfill turns it into an
        // opening-balance entry later.
        await supabase
          .from("savings_cards")
          .update({ current_amount: startingAmount })
          .eq("id", newCard.id)
          .eq("user_id", user.id);
      } else {
        // Don't leave a goal behind that shows 0 when the user typed an amount
        await supabase
          .from("savings_cards")
          .delete()
          .eq("id", newCard.id)
          .eq("user_id", user.id);
        return { error: "Failed to create savings card" };
      }
    }
  }

  revalidatePath("/savings");
  return { success: true };
}

export async function updateSavingsCard(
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

  const cardId = formData.get("card_id") as string;

  if (!cardId) {
    return { error: "Card ID is required" };
  }

  const validated = validateFormData(savingsCardSchema, formData);

  if (!validated.success) {
    const firstError = Object.values(validated.errors)[0];
    return { error: firstError };
  }

  const { error } = await supabase
    .from("savings_cards")
    .update({
      title: validated.data.title,
      // current_amount is not editable here: it changes only through
      // deposits and withdrawals, so it always matches the history.
      target_amount: validated.data.target_amount || null,
      color: validated.data.color,
      updated_at: new Date().toISOString(),
    })
    .eq("id", cardId)
    .eq("user_id", user.id);

  if (error) {
    console.error("Error updating savings card:", error);
    return { error: "Failed to update savings card" };
  }

  revalidatePath("/savings");
  return { success: true };
}

export async function deleteSavingsCard(cardId: string) {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/login");
  }

  const { error } = await supabase
    .from("savings_cards")
    .delete()
    .eq("id", cardId)
    .eq("user_id", user.id);

  if (error) {
    console.error("Error deleting savings card:", error);
    return { error: "Failed to delete savings card" };
  }

  revalidatePath("/savings");
  return { success: true };
}
