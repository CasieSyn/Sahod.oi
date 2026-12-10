"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { FEATURE_COLUMNS, type FeatureKey } from "@/lib/feature-settings";

export async function updateFeatureEnabled(
  feature: FeatureKey,
  enabled: boolean
): Promise<{ success: true } | { error: string }> {
  // Server actions can be called with any arguments, so check them here
  // even though TypeScript checks the callers.
  if (!Object.hasOwn(FEATURE_COLUMNS, feature) || typeof enabled !== "boolean") {
    return { error: "Invalid value" };
  }

  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { error: "Not authenticated. Please log in again." };
  }

  // Upsert so it also works for a user whose profile row is missing.
  const { error } = await supabase.from("profiles").upsert({
    id: user.id,
    [FEATURE_COLUMNS[feature]]: enabled,
    updated_at: new Date().toISOString(),
  });

  if (error) {
    console.error(`Error updating ${feature} setting:`, error.message);
    // PGRST204 = column not found: the migration has not been run yet
    if (error.code === "PGRST204") {
      return {
        error: "This setting isn't available yet. The database migration for it has not been run.",
      };
    }
    return { error: "Failed to save the setting" };
  }

  // The sidebar and page totals depend on these, so refresh everything.
  revalidatePath("/", "layout");
  return { success: true };
}
