import { createClient } from "@/lib/supabase/server";
import { Header } from "@/components/layout/header";
import { RecordDialog } from "@/features/records/components/record-dialog";
import { RecordsTable } from "@/features/records/components/records-table";
import { QuickDeductions } from "@/features/records/components/quick-deductions";
import { QuickAdditionalPay } from "@/features/records/components/quick-additional-pay";
import { SyncDatesButton } from "@/features/records/components/sync-dates-button";
import { getInvestmentsEnabled } from "@/lib/feature-settings";
import type { PayRecord, Category } from "@/types";

async function getRecordsData() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return null;
  }

  let recordsQuery = supabase
    .from("pay_records")
    .select("*, category:categories(*)")
    .eq("user_id", user.id)
    .order("date", { ascending: false });

  // Investments turned off in Settings: leave out income recorded from investments
  if (!(await getInvestmentsEnabled(supabase, user.id))) {
    recordsQuery = recordsQuery.is("investment_id", null);
  }

  const [recordsResult, categoriesResult] = await Promise.all([
    recordsQuery,
    supabase
      .from("categories")
      .select("*")
      .eq("user_id", user.id)
      .order("name"),
  ]);

  return {
    records: (recordsResult.data || []) as PayRecord[],
    categories: (categoriesResult.data || []) as Category[],
  };
}

export default async function RecordsPage() {
  const data = await getRecordsData();

  if (!data) {
    return null;
  }

  return (
    <div className="flex-1 bg-background">
      <Header title="Records" />
      <div className="flex-1 space-y-6 p-6 lg:p-8">
        {/* Page Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-semibold text-foreground">Pay Records</h2>
            <p className="text-sm text-muted-foreground mt-0.5">
              Track and manage your income and deductions
            </p>
          </div>
          <div className="flex items-center gap-3">
            <SyncDatesButton />
            <RecordDialog categories={data.categories} />
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid gap-4 md:grid-cols-2">
          <QuickDeductions salaryRecords={data.records} categories={data.categories} />
          <QuickAdditionalPay salaryRecords={data.records} categories={data.categories} />
        </div>

        {/* Records Table */}
        <RecordsTable records={data.records} categories={data.categories} />
      </div>
    </div>
  );
}
