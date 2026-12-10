import { startOfMonth, endOfMonth, startOfYear, endOfYear, format } from "date-fns";
import { createClient } from "@/lib/supabase/server";
import { Header } from "@/components/layout/header";
import { StatsCards } from "@/features/dashboard/components/stats-cards";
import { DateFilter } from "@/features/dashboard/components/date-filter";
import { MonthlyChart } from "@/features/dashboard/components/monthly-chart";
import { CategoryBreakdownChart } from "@/features/dashboard/components/category-breakdown";
import { RecentRecords } from "@/features/dashboard/components/recent-records";
import { SavingsRateCard } from "@/features/dashboard/components/savings-rate-card";
import { GovernmentContributions } from "@/features/dashboard/components/government-contributions";
import { ThirteenthMonthCard } from "@/features/dashboard/components/thirteenth-month-card";
import { ADDITIONAL_PAY_TYPES } from "@/features/records/constants/additional-pay";
import { getInvestmentsEnabled } from "@/lib/feature-settings";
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

  // Investments turned off in Settings: leave out income recorded from investments
  const investmentsEnabled = await getInvestmentsEnabled(supabase, user.id);
  if (!investmentsEnabled) {
    query = query.is("investment_id", null);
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

  // Calculate previous period stats for comparison
  let prevBasicSalary = 0;
  let prevAdditionalPay = 0;
  let prevTotalDeductions = 0;

  // Get previous period date range
  let prevStartDate: Date | null = null;
  let prevEndDate: Date | null = null;

  if (filterType === "month" && startDate && endDate) {
    const monthAgo = new Date(startDate);
    monthAgo.setMonth(monthAgo.getMonth() - 1);
    prevStartDate = startOfMonth(monthAgo);
    prevEndDate = endOfMonth(monthAgo);
  }

  // Fetch previous period data
  if (prevStartDate && prevEndDate) {
    let prevQuery = supabase
      .from("pay_records")
      .select("*, category:categories(*)")
      .eq("user_id", user.id)
      .gte("date", format(prevStartDate, "yyyy-MM-dd"))
      .lte("date", format(prevEndDate, "yyyy-MM-dd"));

    if (!investmentsEnabled) {
      prevQuery = prevQuery.is("investment_id", null);
    }

    const { data: prevRecords } = await prevQuery;

    prevRecords?.forEach((record) => {
      const category = record.category as { name?: string } | null;
      const categoryName = category?.name || "";

      if (record.type === "income") {
        const isAdditionalPay = ADDITIONAL_PAY_TYPES.some(
          (type) => type.toLowerCase() === categoryName.toLowerCase()
        );
        if (isAdditionalPay) {
          prevAdditionalPay += Number(record.amount);
        } else {
          prevBasicSalary += Number(record.amount);
        }
      } else if (record.type === "deduction") {
        prevTotalDeductions += Number(record.amount);
      }
    });
  }

  const prevTotalEntitlements = prevBasicSalary + prevAdditionalPay;
  const prevNetPay = prevTotalEntitlements - prevTotalDeductions;

  // Calculate percentage changes
  const calculateTrend = (current: number, previous: number) => {
    if (previous === 0) return 0;
    return ((current - previous) / previous) * 100;
  };

  const stats: DashboardStats = {
    basicSalary,
    additionalPay,
    totalEntitlements,
    totalDeductions,
    netPay,
    recordCount: periodRecords?.length || 0,
    trends: prevStartDate ? {
      basicSalary: calculateTrend(basicSalary, prevBasicSalary),
      additionalPay: calculateTrend(additionalPay, prevAdditionalPay),
      totalEntitlements: calculateTrend(totalEntitlements, prevTotalEntitlements),
      totalDeductions: calculateTrend(totalDeductions, prevTotalDeductions),
      netPay: calculateTrend(netPay, prevNetPay),
    } : undefined,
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

  if (!investmentsEnabled) {
    recentQuery = recentQuery.is("investment_id", null);
  }

  const { data: recentRecords } = await recentQuery
    .order("date", { ascending: false })
    .limit(10);

  // Calculate YTD basic salary for 13th month pay
  const yearStart = startOfYear(new Date());
  const yearEnd = endOfYear(new Date());
  let ytdQuery = supabase
    .from("pay_records")
    .select("*, category:categories(*)")
    .eq("user_id", user.id)
    .eq("type", "income")
    .gte("date", format(yearStart, "yyyy-MM-dd"))
    .lte("date", format(yearEnd, "yyyy-MM-dd"));

  if (!investmentsEnabled) {
    ytdQuery = ytdQuery.is("investment_id", null);
  }

  const { data: ytdRecords } = await ytdQuery;

  let totalBasicSalaryYTD = 0;
  const monthsWithSalary = new Set<string>();

  ytdRecords?.forEach((record) => {
    const category = record.category as { name?: string } | null;
    const categoryName = category?.name || "";
    const isAdditionalPay = ADDITIONAL_PAY_TYPES.some(
      (type) => type.toLowerCase() === categoryName.toLowerCase()
    );

    if (!isAdditionalPay) {
      totalBasicSalaryYTD += Number(record.amount);
      const monthKey = format(new Date(record.date), "yyyy-MM");
      monthsWithSalary.add(monthKey);
    }
  });

  return {
    stats,
    monthlyData,
    categoryBreakdown,
    recentRecords: (recentRecords || []) as PayRecord[],
    ytdData: {
      totalBasicSalaryYTD,
      monthsWorked: monthsWithSalary.size,
    },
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
    <div className="flex-1 bg-background min-h-screen">
      <Header title="Dashboard" />
      <div className="flex-1 p-4 md:p-6">
        {/* Welcome Header - NobleUI Style */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            <h2 className="text-xl font-semibold text-foreground">Dashboard Overview</h2>
            <p className="text-sm text-muted-foreground mt-0.5">
              Track your income, deductions, and savings at a glance
            </p>
          </div>
          <DateFilter />
        </div>

        {/* Stats Cards Grid */}
        <div className="mb-6">
          <StatsCards stats={data.stats} />
        </div>

        {/* Charts Row - Revenue & Insights */}
        <div className="grid gap-6 lg:grid-cols-3 items-start mb-6">
          <div className="lg:col-span-2">
            <MonthlyChart data={data.monthlyData} />
          </div>
          <div className="space-y-6">
            <SavingsRateCard stats={data.stats} />
            <ThirteenthMonthCard
              totalBasicSalaryYTD={data.ytdData.totalBasicSalaryYTD}
              monthsWorked={data.ytdData.monthsWorked}
            />
          </div>
        </div>

        {/* Category Breakdown & Government */}
        <div className="grid gap-6 lg:grid-cols-3 mb-6">
          <CategoryBreakdownChart data={data.categoryBreakdown} type="income" />
          <CategoryBreakdownChart data={data.categoryBreakdown} type="deduction" />
          <GovernmentContributions stats={data.stats} />
        </div>

        {/* Recent Records */}
        <RecentRecords records={data.recentRecords} />
      </div>
    </div>
  );
}
