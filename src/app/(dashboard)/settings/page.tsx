import { createClient } from "@/lib/supabase/server";
import { Header } from "@/components/layout/header";
import { ProfileForm } from "@/features/settings/components/profile-form";
import type { Profile } from "@/types";

async function getSettingsData() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return null;
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  return {
    profile: profile as Profile | null,
    email: user.email || "",
  };
}

export default async function SettingsPage() {
  const data = await getSettingsData();

  if (!data) {
    return null;
  }

  return (
    <>
      <Header title="Settings" />
      <div className="flex-1 space-y-6 p-6">
        <div>
          <h2 className="text-lg font-semibold">Account Settings</h2>
          <p className="text-sm text-muted-foreground">
            Manage your account preferences
          </p>
        </div>

        <div className="max-w-2xl">
          <ProfileForm profile={data.profile} email={data.email} />
        </div>
      </div>
    </>
  );
}
