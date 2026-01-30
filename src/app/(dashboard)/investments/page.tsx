import { Header } from "@/components/layout/header";
import { getInvestments, getInvestmentStats, getInvestmentsWithReminders } from "@/features/investments/actions/manage-investments";
import { InvestmentsList } from "@/features/investments/components/investments-list";
import { createClient } from "@/lib/supabase/server";
import type { Category } from "@/types";

export default async function InvestmentsPage() {
  const supabase = await createClient();

  const [investments, stats, investmentsWithReminders, categoriesResult] = await Promise.all([
    getInvestments(),
    getInvestmentStats(),
    getInvestmentsWithReminders(),
    supabase.from("categories").select("*").order("name"),
  ]);

  const categories = (categoriesResult.data || []) as Category[];

  // Create a map of investment ID to reminders
  const remindersMap = new Map(
    investmentsWithReminders.map((inv) => [inv.id, inv.reminders || []])
  );

  return (
    <div className="flex-1 bg-gradient-to-br from-emerald-light/20 via-background to-navy-light/20">
      <Header title="Investments" />
      <div className="flex-1 space-y-6 p-6 lg:p-10">
        <InvestmentsList investments={investments} stats={stats} remindersMap={remindersMap} categories={categories} />
      </div>
    </div>
  );
}
