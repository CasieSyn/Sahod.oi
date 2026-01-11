"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const UpdateRecordSchema = z.object({
  id: z.string().uuid(),
  amount: z.number().positive("Amount must be positive"),
  type: z.enum(["income", "deduction"]),
  category_id: z.string().uuid().optional().nullable(),
  description: z.string().max(500).optional(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid date format"),
});

export async function updateRecord(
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

  const rawData = {
    id: formData.get("id") as string,
    amount: Number(formData.get("amount")),
    type: formData.get("type") as string,
    category_id: formData.get("category_id") || null,
    description: formData.get("description") || undefined,
    date: formData.get("date") as string,
  };

  const validatedFields = UpdateRecordSchema.safeParse(rawData);

  if (!validatedFields.success) {
    return { error: validatedFields.error.issues[0].message };
  }

  const { error } = await supabase
    .from("pay_records")
    .update({
      amount: validatedFields.data.amount,
      type: validatedFields.data.type,
      category_id: validatedFields.data.category_id || null,
      description: validatedFields.data.description || null,
      date: validatedFields.data.date,
      updated_at: new Date().toISOString(),
    })
    .eq("id", validatedFields.data.id)
    .eq("user_id", user.id);

  if (error) {
    return { error: "Failed to update record" };
  }

  revalidatePath("/records");
  revalidatePath("/dashboard");
  return { success: true };
}
