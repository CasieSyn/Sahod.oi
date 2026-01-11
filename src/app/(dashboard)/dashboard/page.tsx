import { startOfMonth, endOfMonth, startOfYear, endOfYear, format } from "date-fns";
import { createClient } from "@/lib/supabase/server";
import { Header } from "@/components/layout/header";
import { StatsCards } from "@/features/dashboard/components/stats-cards";
import { DateFilter } from "@/features/dashboard/components/date-filter";
import { MonthlyChart } from "@/features/dashboard/components/monthly-chart";
import { CategoryBreakdownChart } from "@/features/dashboard/components/category-breakdown";
import { RecentRecords } from "@/features/dashboard/components/recent-records";
import { ADDITIONAL_PAY_TYPES } from "@/features/records/constants/additional-pay";
import type { DashboardStats, MonthlyData, CategoryBreakdown, PayRecord } from "@/types";

interface SearchParams {
  filterType?: string;
  month?: string;
  year?: string;
  startMonth?: string;
  endMonth?: string;
}

function getDateRange(searchParams: SearchParams) {
  const filterType = searchParams.filterType || "month";
  const year = parseInt(searchParams.year || new Date().getFullYear().toString());
  const month = parseInt(searchParams.month || (new Date().getMonth() + 1).toString());
  const startMonth = parseInt(searchParams.startMonth || "1");
  const endMonth = parseInt(searchParams.endMonth || "12");

  let startDate: Date | null = null;
  let endDate: Date | null = null;

  if (filterType === "all") {
    // No date filtering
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
    // range
    startDate = startOfMonth(new Date(year, startMonth - 1, 1));
    endDate = endOfMonth(new Date(year, endMonth - 1, 1));
  }

  return { startDate, endDate, filterType, year, month, startMonth, endMonth };
}

async function getDashboardData(searchParams: SearchParams) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return null;
  }

  const { startDate, endDate, filterType, year, startMonth, endMonth } = getDateRange(searchParams);

  // Get records for the selected period
  let query = supabase
    .from("pay_records")
    .select("*, category:categories(*)")
    .eq("user_id", user.id);

  // Apply date filters only if not "all"
  // Use format() instead of toISOString() to avoid timezone conversion issues
  if (startDate && endDate) {
    const startDateStr = format(startDate, "yyyy-MM-dd");
    const endDateStr = format(endDate, "yyyy-MM-dd");
    query = query.gte("date", startDateStr).lte("date", endDateStr);
  }

  const { data: periodRecords, error: recordsError } = await query;

  if (recordsError) {
    console.error("Error fetching records:", recordsError);
  }

  // Calculate stats
  let basicSalary = 0;
  let additionalPay = 0;
  let totalDeductions = 0;

  periodRecords?.forEach((record) => {
    const category = record.category as { name?: string } | null;
    const categoryName = category?.name || "";

    if (record.type === "income") {
      // Check if it's an additional pay type
      const isAdditionalPay = ADDITIONAL_PAY_TYPES.some(
        (type) => type.toLowerCase() === categoryName.toLowerCase()
      );
      if (isAdditionalPay) {
        additionalPay += Number(record.amount);
      } else {
        basicSalary += Number(record.amount);
      }
    } else if (record.type === "deduction") {
      totalDeductions += Number(record.amount);
    }
  });

  const totalEntitlements = basicSalary + additionalPay;
  const netPay = totalEntitlements - totalDeductions;

  const stats: DashboardStats = {
    basicSalary,
    additionalPay,
    totalEntitlements,
    totalDeductions,
    netPay,
    recordCount: periodRecords?.length || 0,
  };

  // Get monthly data for chart based on filter type
  const monthlyData: MonthlyData[] = [];

  if (filterType === "all") {
    // Group by month for all records
    const monthlyMap = new Map<string, { income: number; deductions: number }>();
    periodRecords?.forEach((record) => {
      const monthKey = format(new Date(record.date), "MMM yyyy");
      const existing = monthlyMap.get(monthKey) || { income: 0, deductions: 0 };
      if (record.type === "income") {
        existing.income += Number(record.amount);
      } else if (record.type === "deduction") {
        existing.deductions += Number(record.amount);
      }
      monthlyMap.set(monthKey, existing);
    });
    // Convert to array and sort by date
    const sortedEntries = Array.from(monthlyMap.entries()).sort((a, b) => {
      return new Date(a[0]).getTime() - new Date(b[0]).getTime();
    });
    sortedEntries.forEach(([month, data]) => {
      monthlyData.push({
        month,
        income: data.income,
        deductions: data.deductions,
        net: data.income - data.deductions,
      });
    });
  } else if (filterType === "year" || filterType === "range") {
    // Show each month in the range
    const start = filterType === "year" ? 0 : startMonth - 1;
    const end = filterType === "year" ? 11 : endMonth - 1;

    for (let m = start; m <= end; m++) {
      const monthStart = startOfMonth(new Date(year, m, 1));
      const monthEnd = endOfMonth(new Date(year, m, 1));

      let income = 0;
      let deductions = 0;

      periodRecords?.forEach((record) => {
        const recordDate = new Date(record.date);
        if (recordDate >= monthStart && recordDate <= monthEnd) {
          if (record.type === "income") {
            income += Number(record.amount);
          } else if (record.type === "deduction") {
            deductions += Number(record.amount);
          }
        }
      });

      monthlyData.push({
        month: format(new Date(year, m, 1), "MMM"),
        income,
        deductions,
        net: income - deductions,
      });
    }
  } else if (startDate) {
    // For single month
    monthlyData.push({
      month: format(startDate, "MMM yyyy"),
      income: basicSalary + additionalPay,
      deductions: totalDeductions,
      net: netPay,
    });
  }

  // Get category breakdown for the period
  const categoryMap = new Map<string, CategoryBreakdown>();
  periodRecords?.forEach((record) => {
    const category = record.category as { name?: string; color?: string } | null;
    const categoryName = category?.name || "Uncategorized";
    const categoryColor = category?.color || "#6b7280";

    const existing = categoryMap.get(categoryName);
    if (existing) {
      existing.value += Number(record.amount);
    } else {
      categoryMap.set(categoryName, {
        name: categoryName,
        value: Number(record.amount),
        color: categoryColor,
        type: record.type as "income" | "deduction",
      });
    }
  });
  const categoryBreakdown = Array.from(categoryMap.values());

  // Get recent records for the period
  let recentQuery = supabase
    .from("pay_records")
    .select("*, category:categories(*)")
    .eq("user_id", user.id);

  if (startDate && endDate) {
    const startDateStr = format(startDate, "yyyy-MM-dd");
    const endDateStr = format(endDate, "yyyy-MM-dd");
    recentQuery = recentQuery.gte("date", startDateStr).lte("date", endDateStr);
  }

  const { data: recentRecords } = await recentQuery
    .order("date", { ascending: false })
    .limit(10);

  return {
    stats,
    monthlyData,
    categoryBreakdown,
    recentRecords: (recentRecords || []) as PayRecord[],
  };
}

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const data = await getDashboardData(params);

  if (!data) {
    return null;
  }

  return (
    <>
      <Header title="Dashboard" />
      <div className="flex-1 space-y-6 p-6">
        <DateFilter />

        <StatsCards stats={data.stats} />

        <div className="grid gap-6 lg:grid-cols-2">
          <MonthlyChart data={data.monthlyData} />
          <div className="grid gap-6">
            <CategoryBreakdownChart data={data.categoryBreakdown} type="income" />
            <CategoryBreakdownChart data={data.categoryBreakdown} type="deduction" />
          </div>
        </div>

        <RecentRecords records={data.recentRecords} />
      </div>
    </>
  );
}
