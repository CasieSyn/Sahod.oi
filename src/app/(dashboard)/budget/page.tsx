import { startOfMonth, endOfMonth, startOfYear, endOfYear, format } from "date-fns";
import { createClient } from "@/lib/supabase/server";
import { Header } from "@/components/layout/header";
import { ModernCard, ModernCardContent } from "@/components/ui/modern-card";
import { BudgetOverview } from "@/features/budget/components/budget-overview";
import { BudgetSettings } from "@/features/budget/components/budget-settings";
import { SavingsCardsSection } from "@/features/budget/components/savings-cards-section";
import { DateFilter } from "@/features/dashboard/components/date-filter";
import { getSavingsCards } from "@/features/budget/actions/manage-savings-cards";
import type { Budget, BudgetCategory, BudgetCategoryLink, BudgetStats, PayRecord } from "@/types";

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

  return { startDate, endDate, filterType, year, month };
}

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
  }).format(amount);
};

async function getBudgetData(searchParams: SearchParams) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return null;
  }

  // Get or create budget
  let budget: Budget | null = null;

  const { data: existingBudget } = await supabase
    .from("budgets")
    .select("*")
    .eq("user_id", user.id)
    .eq("is_active", true)
    .single();

  if (existingBudget) {
    budget = existingBudget as Budget;
  } else {
    // Create default 50/30/20 budget
    const { data: newBudget, error } = await supabase
      .from("budgets")
      .insert({
        user_id: user.id,
        name: "My Budget",
        needs_percentage: 50,
        wants_percentage: 30,
        savings_percentage: 20,
        is_active: true,
      })
      .select()
      .single();

    if (error) {
      console.error("Error creating budget:", error);
      return null;
    }
    budget = newBudget as Budget;
  }

  if (!budget) {
    return null;
  }

  // Get budget categories
  const { data: categoriesData } = await supabase
    .from("budget_categories")
    .select("*")
    .eq("budget_id", budget.id)
    .eq("user_id", user.id)
    .order("created_at", { ascending: true });

  const categories = (categoriesData || []) as BudgetCategory[];

  // Get budget category links
  const categoryIds = categories.map((c) => c.id);
  let categoryLinks: BudgetCategoryLink[] = [];

  if (categoryIds.length > 0) {
    const { data: linksData } = await supabase
      .from("budget_category_links")
      .select("*")
      .in("budget_category_id", categoryIds)
      .eq("user_id", user.id);

    categoryLinks = (linksData || []) as BudgetCategoryLink[];
  }

  // Get records for the selected period
  const { startDate, endDate, filterType, year } = getDateRange(searchParams);

  let query = supabase
    .from("pay_records")
    .select("*")
    .eq("user_id", user.id);

  if (startDate && endDate) {
    const startDateStr = format(startDate, "yyyy-MM-dd");
    const endDateStr = format(endDate, "yyyy-MM-dd");
    query = query.gte("date", startDateStr).lte("date", endDateStr);
  }

  const { data: records } = await query;

  // Calculate totals
  let totalIncome = 0;
  let totalDeductions = 0;

  records?.forEach((record: PayRecord) => {
    if (record.type === "income") {
      totalIncome += Number(record.amount);
    } else if (record.type === "deduction") {
      totalDeductions += Number(record.amount);
    }
  });

  const netPay = totalIncome - totalDeductions;

  // Calculate budget allocations
  const needsAllocated = netPay * (budget.needs_percentage / 100);
  const wantsAllocated = netPay * (budget.wants_percentage / 100);
  const savingsAllocated = netPay * (budget.savings_percentage / 100);

  // Calculate spending per budget category (from linked pay categories)
  const subCategorySpending: Record<string, number> = {};

  // Build a map of pay_category_id to budget_category_id
  const linkMap = new Map<string, string>();
  categoryLinks.forEach((link) => {
    linkMap.set(link.pay_category_id, link.budget_category_id);
  });

  // Calculate spent amounts per budget category
  const budgetCategorySpent: Record<string, number> = {};
  records?.forEach((record: PayRecord) => {
    if (record.type === "deduction" && record.category_id) {
      const budgetCategoryId = linkMap.get(record.category_id);
      if (budgetCategoryId) {
        budgetCategorySpent[budgetCategoryId] =
          (budgetCategorySpent[budgetCategoryId] || 0) + Number(record.amount);
      }
    }
  });

  // Calculate total spent per type (needs/wants/savings)
  let needsSpent = 0;
  let wantsSpent = 0;
  let savingsSpent = 0;

  categories.forEach((cat) => {
    const spent = budgetCategorySpent[cat.id] || 0;
    subCategorySpending[cat.id] = spent;

    if (cat.type === "needs") {
      needsSpent += spent;
    } else if (cat.type === "wants") {
      wantsSpent += spent;
    } else if (cat.type === "savings") {
      savingsSpent += spent;
    }
  });

  const stats: BudgetStats = {
    netPay,
    needs: {
      allocated: needsAllocated,
      spent: needsSpent,
      remaining: needsAllocated - needsSpent,
      percentage: needsAllocated > 0 ? (needsSpent / needsAllocated) * 100 : 0,
    },
    wants: {
      allocated: wantsAllocated,
      spent: wantsSpent,
      remaining: wantsAllocated - wantsSpent,
      percentage: wantsAllocated > 0 ? (wantsSpent / wantsAllocated) * 100 : 0,
    },
    savings: {
      allocated: savingsAllocated,
      spent: savingsSpent,
      remaining: savingsAllocated - savingsSpent,
      percentage: savingsAllocated > 0 ? (savingsSpent / savingsAllocated) * 100 : 0,
    },
  };

  // Get period label
  let periodLabel = "All Time";
  if (filterType === "month" && startDate) {
    periodLabel = format(startDate, "MMMM yyyy");
  } else if (filterType === "year") {
    periodLabel = `Year ${year}`;
  } else if (filterType === "range" && startDate && endDate) {
    periodLabel = `${format(startDate, "MMM")} - ${format(endDate, "MMM yyyy")}`;
  }

  return {
    budget,
    stats,
    categories,
    subCategorySpending,
    periodLabel,
  };
}

export default async function BudgetPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const [data, savingsCards] = await Promise.all([
    getBudgetData(params),
    getSavingsCards(),
  ]);

  if (!data) {
    return (
      <>
        <Header title="Budget" />
        <div className="flex-1 flex items-center justify-center p-6">
          <div className="text-center space-y-4">
            <h2 className="text-xl font-semibold">Budget Setup Required</h2>
            <p className="text-muted-foreground">
              Please run the database migration to enable the Budget feature.
            </p>
          </div>
        </div>
      </>
    );
  }

  return (
    <div className="flex-1 bg-background">
      <Header title="Budget" />
      <div className="flex-1 space-y-6 p-6 lg:p-8">
        {/* Page Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-xl font-semibold text-foreground">Budget</h1>
            <p className="text-sm text-muted-foreground mt-0.5">
              Track your spending with the 50/30/20 rule
            </p>
          </div>
          <div className="flex items-center gap-2">
            <BudgetSettings budget={data.budget} />
          </div>
        </div>

        {/* Net Pay Card */}
        <ModernCard>
          <ModernCardContent className="py-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">Net Pay</p>
                <p className="text-2xl font-bold text-foreground">{formatCurrency(data.stats.netPay)}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{data.periodLabel}</p>
              </div>
              <div className="text-right text-sm">
                <div className="flex items-center gap-4">
                  <div>
                    <p className="text-xs text-muted-foreground">Needs</p>
                    <p className="font-medium">{data.budget.needs_percentage}%</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Wants</p>
                    <p className="font-medium">{data.budget.wants_percentage}%</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Savings</p>
                    <p className="font-medium">{data.budget.savings_percentage}%</p>
                  </div>
                </div>
              </div>
            </div>
          </ModernCardContent>
        </ModernCard>

        {/* Date Filter */}
        <DateFilter />

        {/* Budget Overview (3-column on desktop, tabs on mobile) */}
        <BudgetOverview
          budget={data.budget}
          stats={data.stats}
          categories={data.categories}
          subCategorySpending={data.subCategorySpending}
        />

        {/* Savings Cards Section */}
        <SavingsCardsSection cards={savingsCards} />
      </div>
    </div>
  );
}
