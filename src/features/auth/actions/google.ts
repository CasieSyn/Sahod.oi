"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function signInWithGoogle() {
  const supabase = await createClient();
  const headersList = await headers();

  // Server actions are POST requests, so the browser sends an Origin header.
  // Fall back to the host header in case a proxy strips it.
  const host = headersList.get("x-forwarded-host") ?? headersList.get("host");
  const proto = headersList.get("x-forwarded-proto") ?? "http";
  const origin = headersList.get("origin") ?? (host ? `${proto}://${host}` : "");

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: `${origin}/auth/callback`,
    },
  });

  if (error || !data.url) {
    redirect("/login?error=auth");
  }

  // Send the browser to Google's account chooser.
  redirect(data.url);
}
