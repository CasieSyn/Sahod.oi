"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function logout() {
  try {
    const supabase = await createClient();
    const { error } = await supabase.auth.signOut();

    if (error) {
      console.error("Logout error:", error.message);
    }

    revalidatePath("/", "layout");
  } catch (error) {
    console.error("Unexpected logout error:", error);
  }

  redirect("/login");
}
