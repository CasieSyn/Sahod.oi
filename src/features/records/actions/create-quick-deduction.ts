"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { DEDUCTION_PRESETS, DEDUCTION_COLORS } from "../constants/deductions";

const QuickDeductionSchema = z.object({
  deductionType: z.enum(["SSS", "PhilHealth", "Pag-IBIG", "Adjustment"]),
  amount: z.number().positive("Amount must be positive"),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid date format"),
  description: z.string().max(500).optional(),
  parentRecordId: z.string().uuid().optional(),
});

export async function createQuickDeduction(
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

  const deductionType = formData.get("deductionType") as string;
  const customAmount = formData.get("amount");
  const amount = customAmount
    ? Number(customAmount)
    : DEDUCTION_PRESETS[deductionType as keyof typeof DEDUCTION_PRESETS];
  const parentRecordId = formData.get("parentRecordId") as string | null;

  const rawData = {
    deductionType,
    amount,
    date: formData.get("date") as string,
    description: formData.get("description") || undefined,
    parentRecordId: parentRecordId || undefined,
  };

  const validatedFields = QuickDeductionSchema.safeParse(rawData);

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

  // Find or create the category using upsert to prevent race conditions
  const { data: category, error: categoryError } = await supabase
    .from("categories")
    .upsert(
      {
        user_id: user.id,
        name: validatedFields.data.deductionType,
        type: "deduction",
        color: DEDUCTION_COLORS[validatedFields.data.deductionType] || "#6b7280",
      },
      {
        onConflict: "user_id,name,type",
        ignoreDuplicates: false,
      }
    )
    .select("id")
    .single();

  let categoryId: string;

  if (categoryError || !category) {
    // Fallback: try to fetch existing category if upsert fails
    const { data: existingCategory } = await supabase
      .from("categories")
      .select("id")
      .eq("user_id", user.id)
      .eq("name", validatedFields.data.deductionType)
      .eq("type", "deduction")
      .single();

    if (!existingCategory) {
      return { error: "Failed to create or find category" };
    }
    categoryId = existingCategory.id;
  } else {
    categoryId = category.id;
  }

  // Create the deduction record
  const { error } = await supabase.from("pay_records").insert({
    user_id: user.id,
    amount: validatedFields.data.amount,
    type: "deduction",
    category_id: categoryId,
    description: validatedFields.data.description || null,
    date: recordDate,
    parent_record_id: validatedFields.data.parentRecordId || null,
  });

  if (error) {
    return { error: "Failed to create deduction record" };
  }

  revalidatePath("/records");
  revalidatePath("/dashboard");
  return { success: true };
}
