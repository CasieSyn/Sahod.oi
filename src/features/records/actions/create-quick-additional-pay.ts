"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { ADDITIONAL_PAY_TYPES, ADDITIONAL_PAY_COLORS } from "../constants/additional-pay";

const QuickAdditionalPaySchema = z.object({
  payType: z.enum(ADDITIONAL_PAY_TYPES),
  amount: z.number().positive("Amount must be positive"),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid date format"),
  description: z.string().max(500).optional(),
  parentRecordId: z.string().uuid().optional(),
});

export async function createQuickAdditionalPay(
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

  const payType = formData.get("payType") as string;
  const amount = Number(formData.get("amount"));
  const parentRecordId = formData.get("parentRecordId") as string | null;

  const rawData = {
    payType,
    amount,
    date: formData.get("date") as string,
    description: formData.get("description") || undefined,
    parentRecordId: parentRecordId || undefined,
  };

  const validatedFields = QuickAdditionalPaySchema.safeParse(rawData);

  if (!validatedFields.success) {
    return { error: validatedFields.error.issues[0].message };
  }

  // If parentRecordId is provided, verify it's a valid income record and get its date
  let recordDate = validatedFields.data.date;
  if (validatedFields.data.parentRecordId) {
    const { data: parentRecord, error: parentError } = await supabase
      .from("pay_records")
      .select("id, type, date, parent_record_id")
      .eq("id", validatedFields.data.parentRecordId)
      .eq("user_id", user.id)
      .single();

    if (parentError || !parentRecord || parentRecord.type !== "income" || parentRecord.parent_record_id) {
      return { error: "Invalid parent record. Must be a base income record." };
    }
    // Use the parent's date for the linked record
    recordDate = parentRecord.date;
  }

  // Find or create the category
  const { data: existingCategory } = await supabase
    .from("categories")
    .select("id")
    .eq("user_id", user.id)
    .eq("name", validatedFields.data.payType)
    .eq("type", "income")
    .single();

  let categoryId = existingCategory?.id;

  // If category doesn't exist, create it
  if (!categoryId) {
    const { data: newCategory, error: categoryError } = await supabase
      .from("categories")
      .insert({
        user_id: user.id,
        name: validatedFields.data.payType,
        type: "income",
        color: ADDITIONAL_PAY_COLORS[validatedFields.data.payType] || "#22c55e",
      })
      .select("id")
      .single();

    if (categoryError) {
      return { error: "Failed to create category" };
    }
    categoryId = newCategory.id;
  }

  // Create the income record
  const { error } = await supabase.from("pay_records").insert({
    user_id: user.id,
    amount: validatedFields.data.amount,
    type: "income",
    category_id: categoryId,
    description: validatedFields.data.description || null,
    date: recordDate,
    parent_record_id: validatedFields.data.parentRecordId || null,
  });

  if (error) {
    return { error: "Failed to create additional pay record" };
  }

  revalidatePath("/records");
  revalidatePath("/dashboard");
  return { success: true };
}
