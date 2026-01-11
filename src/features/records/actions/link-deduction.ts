"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function linkDeduction(recordId: string, parentRecordId: string) {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/login");
  }

  // Verify parent record is an income record owned by user (and not a linked additional pay)
  const { data: parentRecord, error: parentError } = await supabase
    .from("pay_records")
    .select("id, type, date, parent_record_id")
    .eq("id", parentRecordId)
    .eq("user_id", user.id)
    .single();

  if (parentError || !parentRecord || parentRecord.type !== "income" || parentRecord.parent_record_id) {
    return { error: "Invalid parent record. Must be a base income record." };
  }

  // Verify the record to link exists and is owned by user
  const { data: recordToLink, error: recordError } = await supabase
    .from("pay_records")
    .select("id, type")
    .eq("id", recordId)
    .eq("user_id", user.id)
    .single();

  if (recordError || !recordToLink) {
    return { error: "Invalid record." };
  }

  // Update the record with parent link AND set its date to match the parent
  const { error } = await supabase
    .from("pay_records")
    .update({
      parent_record_id: parentRecordId,
      date: parentRecord.date,
      updated_at: new Date().toISOString(),
    })
    .eq("id", recordId)
    .eq("user_id", user.id);

  if (error) {
    return { error: "Failed to link record" };
  }

  revalidatePath("/records");
  revalidatePath("/dashboard");
  return { success: true };
}

export async function unlinkDeduction(deductionId: string) {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/login");
  }

  const { error } = await supabase
    .from("pay_records")
    .update({
      parent_record_id: null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", deductionId)
    .eq("user_id", user.id);

  if (error) {
    return { error: "Failed to unlink deduction" };
  }

  revalidatePath("/records");
  revalidatePath("/dashboard");
  return { success: true };
}
