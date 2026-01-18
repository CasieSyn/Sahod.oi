"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { loginSchema, validateFormData } from "@/lib/validations";

export async function login(
  prevState: { error?: string; fieldErrors?: Record<string, string> } | null,
  formData: FormData
) {
  try {
    // Validate input
    const validation = validateFormData(loginSchema, formData);
    if (!validation.success) {
      return { fieldErrors: validation.errors };
    }

    const supabase = await createClient();
    const { error } = await supabase.auth.signInWithPassword(validation.data);

    if (error) {
      // Map common Supabase errors to user-friendly messages
      if (error.message.includes("Invalid login credentials")) {
        return { error: "Invalid email or password. Please try again." };
      }
      if (error.message.includes("Email not confirmed")) {
        return { error: "Please verify your email address before logging in." };
      }
      return { error: error.message };
    }

    revalidatePath("/", "layout");
    redirect("/dashboard");
  } catch (error) {
    // redirect() throws a NEXT_REDIRECT error which is expected behavior
    throw error;
  }
}
