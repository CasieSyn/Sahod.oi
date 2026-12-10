import type { SupabaseClient } from "@supabase/supabase-js";

/**
 * Optional parts of the app a user can turn off in Settings > Preferences.
 * Each one is a boolean column on profiles, default true.
 */
export const FEATURE_COLUMNS = {
  investments: "investments_enabled",
  savings: "savings_enabled",
} as const;

export type FeatureKey = keyof typeof FEATURE_COLUMNS;

type FeatureFlags = {
  investments_enabled?: boolean | null;
  savings_enabled?: boolean | null;
};

/**
 * Reads one feature switch for a user.
 *
 * Defaults to true when the profile row or the column is missing, so the app
 * behaves as before until the user turns the feature off. Each switch is read
 * with its own query on purpose: selecting a column that does not exist yet
 * fails the whole query, and one missing migration should not affect the
 * other switch.
 */
async function getFeatureEnabled(
  supabase: SupabaseClient,
  userId: string,
  feature: FeatureKey
): Promise<boolean> {
  const column = FEATURE_COLUMNS[feature];

  const { data, error } = await supabase
    .from("profiles")
    .select(column)
    .eq("id", userId)
    .maybeSingle();

  if (error || !data) {
    return true;
  }

  return (data as FeatureFlags)[column] !== false;
}

export function getInvestmentsEnabled(supabase: SupabaseClient, userId: string) {
  return getFeatureEnabled(supabase, userId, "investments");
}

export function getSavingsEnabled(supabase: SupabaseClient, userId: string) {
  return getFeatureEnabled(supabase, userId, "savings");
}

/** Same rule for a profile row that is already loaded. */
export function isInvestmentsEnabled(profile: FeatureFlags | null | undefined): boolean {
  return profile?.investments_enabled !== false;
}

export function isSavingsEnabled(profile: FeatureFlags | null | undefined): boolean {
  return profile?.savings_enabled !== false;
}
