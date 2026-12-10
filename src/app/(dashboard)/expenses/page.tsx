import { startOfMonth, endOfMonth, startOfYear, endOfYear, format } from "date-fns";
import { createClient } from "@/lib/supabase/server";
import { Header } from "@/components/layout/header";
import { ModernCard, ModernCardContent } from "@/components/ui/modern-card";
import { DateFilter } from "@/features/dashboard/components/date-filter";
import { ExpensesOverview } from "@/features/expenses/components/expenses-overview";
import { getInvestmentsEnabled } from "@/lib/feature-settings";
import type { Budget, BudgetCategory, BudgetCategoryLink, PayRecord, Category } from "@/types";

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

export interface ExpenseWithCategory extends PayRecord {
  category?: Category;
  budgetType?: "needs" | "wants" | "savings" | "uncategorized";
}

async function getExpensesData(searchParams: SearchParams) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return null;
  }

  // Get budget for reference
  const { data: budget } = await supabase
    .from("budgets")
    .select("*")
    .eq("user_id", user.id)
    .eq("is_active", true)
    .single();

  if (!budget) {
    return null;
  }

  // Get budget categories
  const { data: budgetCategories } = await supabase
    .from("budget_categories")
    .select("*")
    .eq("budget_id", budget.id)
    .eq("user_id", user.id);

  const categories = (budgetCategories || []) as BudgetCategory[];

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

  // Build reverse map: pay_category_id -> budget_category
  const linkMap = new Map<string, BudgetCategory>();
  categoryLinks.forEach((link) => {
    const budgetCat = categories.find((c) => c.id === link.budget_category_id);
    if (budgetCat) {
      linkMap.set(link.pay_category_id, budgetCat);
    }
  });

  // Get expenses (deductions only) for the selected period
  const { startDate, endDate, filterType, year } = getDateRange(searchParams);

  let query = supabase
    .from("pay_records")
    .select("*, category:categories(*)")
    .eq("user_id", user.id)
    .eq("type", "deduction")
    .order("date", { ascending: false });

  if (startDate && endDate) {
    const startDateStr = format(startDate, "yyyy-MM-dd");
    const endDateStr = format(endDate, "yyyy-MM-dd");
    query = query.gte("date", startDateStr).lte("date", endDateStr);
  }

  // Investments turned off in Settings: leave out investment-linked records
  if (!(await getInvestmentsEnabled(supabase, user.id))) {
    query = query.is("investment_id", null);
  }

  const { data: expenses } = await query;

  // Add budget type to each expense
  const expensesWithType: ExpenseWithCategory[] = (expenses || []).map((expense) => {
    const budgetCategory = expense.category_id ? linkMap.get(expense.category_id) : undefined;
    return {
      ...expense,
      budgetType: budgetCategory?.type || "uncategorized",
    };
  });

  // Group expenses by budget type
  const needsExpenses = expensesWithType.filter((e) => e.budgetType === "needs");
  const wantsExpenses = expensesWithType.filter((e) => e.budgetType === "wants");
  const savingsExpenses = expensesWithType.filter((e) => e.budgetType === "savings");
  const uncategorizedExpenses = expensesWithType.filter((e) => e.budgetType === "uncategorized");

  // Calculate totals
  const totalNeeds = needsExpenses.reduce((sum, e) => sum + Number(e.amount), 0);
  const totalWants = wantsExpenses.reduce((sum, e) => sum + Number(e.amount), 0);
  const totalSavings = savingsExpenses.reduce((sum, e) => sum + Number(e.amount), 0);
  const totalUncategorized = uncategorizedExpenses.reduce((sum, e) => sum + Number(e.amount), 0);
  const totalExpenses = totalNeeds + totalWants + totalSavings + totalUncategorized;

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
    budget: budget as Budget,
    expenses: expensesWithType,
    needsExpenses,
    wantsExpenses,
    savingsExpenses,
    uncategorizedExpenses,
    totals: {
      needs: totalNeeds,
      wants: totalWants,
      savings: totalSavings,
      uncategorized: totalUncategorized,
      total: totalExpenses,
    },
    periodLabel,
  };
}

export default async function ExpensesPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const data = await getExpensesData(params);

  if (!data) {
    return (
      <>
        <Header title="Expenses" />
        <div className="flex-1 flex items-center justify-center p-6">
          <div className="text-center space-y-4">
            <h2 className="text-xl font-semibold">Budget Setup Required</h2>
            <p className="text-muted-foreground">
              Please set up your budget first to start tracking expenses.
            </p>
          </div>
        </div>
      </>
    );
  }

  return (
    <div className="flex-1 bg-background">
      <Header title="Expenses" />
      <div className="flex-1 space-y-6 p-6 lg:p-8">
        {/* Page Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-xl font-semibold text-foreground">Expenses</h1>
            <p className="text-sm text-muted-foreground mt-0.5">
              Track your spending by category
            </p>
          </div>
        </div>

        {/* Total Expenses Card */}
        <ModernCard>
          <ModernCardContent className="py-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">
                  Total Expenses
                </p>
                <p className="text-2xl font-bold text-foreground">
                  {formatCurrency(data.totals.total)}
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">{data.periodLabel}</p>
              </div>
              <div className="text-right text-sm">
                <div className="flex items-center gap-4">
                  <div>
                    <p className="text-xs text-muted-foreground">Needs</p>
                    <p className="font-medium text-primary">{formatCurrency(data.totals.needs)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Wants</p>
                    <p className="font-medium text-warning">{formatCurrency(data.totals.wants)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Savings</p>
                    <p className="font-medium text-success">{formatCurrency(data.totals.savings)}</p>
                  </div>
                </div>
              </div>
            </div>
          </ModernCardContent>
        </ModernCard>

        {/* Date Filter */}
        <DateFilter />

        {/* Expenses Overview */}
        <ExpensesOverview
          budget={data.budget}
          needsExpenses={data.needsExpenses}
          wantsExpenses={data.wantsExpenses}
          savingsExpenses={data.savingsExpenses}
          uncategorizedExpenses={data.uncategorizedExpenses}
          totals={data.totals}
        />
      </div>
    </div>
  );
}
