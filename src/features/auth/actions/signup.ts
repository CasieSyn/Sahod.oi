"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { signupSchema, validateFormData } from "@/lib/validations";

export async function signup(
  prevState: { error?: string; fieldErrors?: Record<string, string>; success?: boolean } | null,
  formData: FormData
) {
  try {
    // Validate input
    const validation = validateFormData(signupSchema, formData);
    if (!validation.success) {
      return { fieldErrors: validation.errors };
    }

    const supabase = await createClient();
    const { error } = await supabase.auth.signUp({
      email: validation.data.email,
      password: validation.data.password,
    });

    if (error) {
      // Map common Supabase errors to user-friendly messages
      if (error.message.includes("already registered")) {
        return { error: "An account with this email already exists. Try logging in instead." };
      }
      if (error.message.includes("Password")) {
        return { error: error.message };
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
