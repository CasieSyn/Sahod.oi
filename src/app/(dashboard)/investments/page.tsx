import { startOfMonth, endOfMonth, startOfYear, endOfYear, format } from "date-fns";
import { Header } from "@/components/layout/header";
import { DateFilter } from "@/features/dashboard/components/date-filter";
import { getInvestments, getInvestmentStats, getInvestmentsWithReminders } from "@/features/investments/actions/manage-investments";
import { InvestmentsList } from "@/features/investments/components/investments-list";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getInvestmentsEnabled } from "@/lib/feature-settings";
import type { Category } from "@/types";

interface SearchParams {
  filterType?: string;
  month?: string;
  year?: string;
  startMonth?: string;
  endMonth?: string;
}

function getDateRange(searchParams: SearchParams) {
  const filterType = searchParams.filterType || "all";
  const year = parseInt(searchParams.year || new Date().getFullYear().toString());
  const month = parseInt(searchParams.month || (new Date().getMonth() + 1).toString());
  const startMonth = parseInt(searchParams.startMonth || "1");
  const endMonth = parseInt(searchParams.endMonth || "12");

  let startDate: Date | null = null;
  let endDate: Date | null = null;

  if (filterType === "all") {
    startDate = null;
    endDate = null;
  } else if (filterType === "month") {
    const date = new Date(year, month - 1, 1);
    startDate = startOfMonth(date);
    endDate = endOfMonth(date);
  } else if (filterType === "year") {
    const date = new Date(year, 0, 1);
    startDate = startOfYear(date);
    endDate = endOfYear(date);
  } else {
    startDate = startOfMonth(new Date(year, startMonth - 1, 1));
    endDate = endOfMonth(new Date(year, endMonth - 1, 1));
  }

  return { startDate, endDate };
}

export default async function InvestmentsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const { startDate, endDate } = getDateRange(params);

  const startDateStr = startDate ? format(startDate, "yyyy-MM-dd") : undefined;
  const endDateStr = endDate ? format(endDate, "yyyy-MM-dd") : undefined;

  const supabase = await createClient();

  // Feature turned off in Settings: the page is not available
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (user && !(await getInvestmentsEnabled(supabase, user.id))) {
    redirect("/dashboard");
  }

  const [investments, stats, investmentsWithReminders, categoriesResult] = await Promise.all([
    getInvestments(startDateStr, endDateStr),
    getInvestmentStats(startDateStr, endDateStr),
    getInvestmentsWithReminders(),
    supabase.from("categories").select("*").order("name"),
  ]);

  const categories = (categoriesResult.data || []) as Category[];

  const remindersMap = new Map(
    investmentsWithReminders.map((inv) => [inv.id, inv.reminders || []])
  );

  return (
    <div className="flex-1 bg-background">
      <Header title="Investments" />
      <div className="flex-1 space-y-4 sm:space-y-6 p-4 sm:p-6 lg:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold text-foreground">Investments</h2>
            <p className="text-sm text-muted-foreground mt-0.5">
              Track your investment portfolio and returns
            </p>
          </div>
          <DateFilter defaultFilterType="all" />
        </div>
        <InvestmentsList investments={investments} stats={stats} remindersMap={remindersMap} categories={categories} />
      </div>
    </div>
  );
}
