"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const ProfileSchema = z.object({
  full_name: z.string().min(1, "Name is required").max(100),
  avatar_url: z.string().url().nullable().optional(),
});

export async function updateProfile(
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

  const avatarUrlValue = formData.get("avatar_url") as string;
  const rawData = {
    full_name: formData.get("full_name") as string,
    avatar_url: avatarUrlValue === "" ? null : avatarUrlValue || null,
  };

  const validatedFields = ProfileSchema.safeParse(rawData);

  if (!validatedFields.success) {
    return { error: validatedFields.error.issues[0].message };
  }

  // Upsert profile
  const { error } = await supabase.from("profiles").upsert({
    id: user.id,
    full_name: validatedFields.data.full_name,
    avatar_url: validatedFields.data.avatar_url,
    updated_at: new Date().toISOString(),
  });

  if (error) {
    return { error: "Failed to update profile" };
  }

  revalidatePath("/settings");
  revalidatePath("/");
  return { success: true };
}
