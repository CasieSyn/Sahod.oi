"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const CategorySchema = z.object({
  name: z.string().min(1, "Name is required").max(50),
  type: z.enum(["income", "deduction"]),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/, "Invalid color format"),
  default_amount: z.string().optional().transform((val) => val ? parseFloat(val) : null),
});

export async function createCategory(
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
    name: formData.get("name") as string,
    type: formData.get("type") as string,
    color: formData.get("color") as string,
    default_amount: formData.get("default_amount") as string,
  };

  const validatedFields = CategorySchema.safeParse(rawData);

  if (!validatedFields.success) {
    return { error: validatedFields.error.issues[0].message };
  }

  const { error } = await supabase.from("categories").insert({
    user_id: user.id,
    name: validatedFields.data.name,
    type: validatedFields.data.type,
    color: validatedFields.data.color,
    default_amount: validatedFields.data.default_amount,
  });

  if (error) {
    return { error: "Failed to create category" };
  }

  revalidatePath("/categories");
  revalidatePath("/records");
  return { success: true };
}

export async function updateCategory(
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

  const id = formData.get("id") as string;
  const rawData = {
    name: formData.get("name") as string,
    type: formData.get("type") as string,
    color: formData.get("color") as string,
    default_amount: formData.get("default_amount") as string,
  };

  const validatedFields = CategorySchema.safeParse(rawData);

  if (!validatedFields.success) {
    return { error: validatedFields.error.issues[0].message };
  }

  const { error } = await supabase
    .from("categories")
    .update({
      name: validatedFields.data.name,
      type: validatedFields.data.type,
      color: validatedFields.data.color,
      default_amount: validatedFields.data.default_amount,
    })
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) {
    return { error: "Failed to update category" };
  }

  revalidatePath("/categories");
  revalidatePath("/records");
  return { success: true };
}

export async function deleteCategory(id: string) {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/login");
  }

  const { error } = await supabase
    .from("categories")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) {
    return { error: "Failed to delete category" };
  }

  revalidatePath("/categories");
  revalidatePath("/records");
  return { success: true };
}
