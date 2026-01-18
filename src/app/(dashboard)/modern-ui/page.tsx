import { createClient } from "@/lib/supabase/server";
import { ModernDashboard } from "@/components/dashboard/modern-dashboard";
import { redirect } from "next/navigation";

export default async function ModernUIPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  return <ModernDashboard />;
}
