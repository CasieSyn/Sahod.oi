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

  return data as SavingsCard[];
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

  const { error } = await supabase.from("savings_cards").insert({
    user_id: user.id,
    title: validated.data.title,
    current_amount: validated.data.current_amount,
    target_amount: validated.data.target_amount || null,
    color: validated.data.color,
    display_order: nextOrder,
  });

  if (error) {
    console.error("Error creating savings card:", error);
    return { error: "Failed to create savings card" };
  }

  revalidatePath("/budget");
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
      current_amount: validated.data.current_amount,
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

  revalidatePath("/budget");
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

  revalidatePath("/budget");
  return { success: true };
}
