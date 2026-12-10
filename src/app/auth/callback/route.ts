import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

const ALLOWED_REDIRECTS = [
  "/dashboard",
  "/reset-password",
  "/login",
  "/records",
  "/investments",
  "/savings",
  "/reminders",
  "/categories",
  "/settings",
  "/budget",
];

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/dashboard";

  // Validate redirect to prevent open redirect vulnerability
  const safeNext = ALLOWED_REDIRECTS.some(
    (path) => next === path || next.startsWith(path + "/")
  )
    ? next
    : "/dashboard";

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error) {
      return NextResponse.redirect(`${origin}${safeNext}`);
    }
  }

  return NextResponse.redirect(`${origin}/login?error=auth`);
}
