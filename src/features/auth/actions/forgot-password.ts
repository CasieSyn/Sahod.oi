"use server";

import { createClient } from "@/lib/supabase/server";
import { headers } from "next/headers";

export async function forgotPassword(
  prevState: { error?: string; success?: string } | null,
  formData: FormData
) {
  const supabase = await createClient();
  const headersList = await headers();
  const origin = headersList.get("origin") || "";

  const email = formData.get("email") as string;

  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${origin}/auth/callback?next=/reset-password`,
  });

  if (error) {
    return { error: error.message };
  }

  return { success: "Check your email for a password reset link" };
}
