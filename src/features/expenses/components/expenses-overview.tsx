"use client";

import { useState } from "react";
import { Receipt, PiggyBank } from "lucide-react";
import { ModernCard, ModernCardContent, ModernCardHeader } from "@/components/ui/modern-card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ExpenseList } from "./expense-list";
import { QuickExpenseForm } from "@/features/budget/components/quick-expense-form";
import type { Budget } from "@/types";
import type { ExpenseWithCategory } from "@/app/(dashboard)/expenses/page";

interface ExpensesOverviewProps {
  budget: Budget;
  needsExpenses: ExpenseWithCategory[];
  wantsExpenses: ExpenseWithCategory[];
  savingsExpenses: ExpenseWithCategory[];
  uncategorizedExpenses: ExpenseWithCategory[];
  totals: {
    needs: number;
    wants: number;
    savings: number;
    uncategorized: number;
    total: number;
  };
}

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
  }).format(amount);
};

interface ExpenseCategoryCardProps {
  type: "needs" | "wants" | "savings";
  title: string;
  total: number;
  expenses: ExpenseWithCategory[];
  budgetId: string;
  color: string;
  badgeColor: string;
  buttonColor: string;
}

function ExpenseCategoryCard({
  type,
  title,
  total,
  expenses,
  budgetId,
  color,
  badgeColor,
  buttonColor,
}: ExpenseCategoryCardProps) {
  const [showAddForm, setShowAddForm] = useState(false);
  const isSavings = type === "savings";

  return (
    <ModernCard className={`border-l-4 ${color}`}>
      <ModernCardHeader className="pb-3">
        <div className="flex items-center justify-between mb-2">
          <span className={`text-xs font-semibold uppercase tracking-wider px-2 py-0.5 rounded ${badgeColor}`}>
            {title}
          </span>
          <span className="text-sm text-muted-foreground">
            {expenses.length} {expenses.length === 1 ? "item" : "items"}
          </span>
        </div>
        <div className="text-2xl font-bold text-foreground">{formatCurrency(total)}</div>

        {/* Add Button */}
        <Button
          size="sm"
          className={`w-full mt-3 gap-2 ${buttonColor}`}
          onClick={() => setShowAddForm(true)}
        >
          {isSavings ? <PiggyBank className="size-4" /> : <Receipt className="size-4" />}
          {isSavings ? "Add Savings" : "Add Expense"}
        </Button>
      </ModernCardHeader>

      <ModernCardContent className="pt-0 border-t border-border">
        <ExpenseList expenses={expenses} maxItems={5} />
      </ModernCardContent>

      {/* Quick Expense Form Dialog */}
      <QuickExpenseForm
        budgetId={budgetId}
        budgetType={type}
        open={showAddForm}
        onOpenChange={setShowAddForm}
      />
    </ModernCard>
  );
}

export function ExpensesOverview({
  budget,
  needsExpenses,
  wantsExpenses,
  savingsExpenses,
  uncategorizedExpenses,
  totals,
}: ExpensesOverviewProps) {
  // Desktop: 3-column layout, Mobile: tabs
  return (
    <>
      {/* Desktop View - 3 columns */}
      <div className="hidden md:grid md:grid-cols-3 gap-6">
        <ExpenseCategoryCard
          type="needs"
          title="Needs"
          total={totals.needs}
          expenses={needsExpenses}
          budgetId={budget.id}
          color="border-l-primary bg-primary/5"
          badgeColor="bg-primary/10 text-primary"
          buttonColor="bg-primary hover:bg-primary/90 text-primary-foreground"
        />
        <ExpenseCategoryCard
          type="wants"
          title="Wants"
          total={totals.wants}
          expenses={wantsExpenses}
          budgetId={budget.id}
          color="border-l-warning bg-warning/5"
          badgeColor="bg-warning/10 text-warning"
          buttonColor="bg-warning hover:bg-warning/90 text-warning-foreground"
        />
        <ExpenseCategoryCard
          type="savings"
          title="Savings"
          total={totals.savings}
          expenses={savingsExpenses}
          budgetId={budget.id}
          color="border-l-success bg-success/5"
          badgeColor="bg-success/10 text-success"
          buttonColor="bg-success hover:bg-success/90 text-white"
        />
      </div>

      {/* Mobile View - Tabs */}
      <div className="md:hidden">
        <Tabs defaultValue="needs" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="needs" className="text-xs">
              Needs
              <span className="ml-1 text-muted-foreground">({needsExpenses.length})</span>
            </TabsTrigger>
            <TabsTrigger value="wants" className="text-xs">
              Wants
              <span className="ml-1 text-muted-foreground">({wantsExpenses.length})</span>
            </TabsTrigger>
            <TabsTrigger value="savings" className="text-xs">
              Savings
              <span className="ml-1 text-muted-foreground">({savingsExpenses.length})</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="needs" className="mt-4">
            <ExpenseCategoryCard
              type="needs"
              title="Needs"
              total={totals.needs}
              expenses={needsExpenses}
              budgetId={budget.id}
              color="border-l-primary bg-primary/5"
              badgeColor="bg-primary/10 text-primary"
              buttonColor="bg-primary hover:bg-primary/90 text-primary-foreground"
            />
          </TabsContent>

          <TabsContent value="wants" className="mt-4">
            <ExpenseCategoryCard
              type="wants"
              title="Wants"
              total={totals.wants}
              expenses={wantsExpenses}
              budgetId={budget.id}
              color="border-l-warning bg-warning/5"
              badgeColor="bg-warning/10 text-warning"
              buttonColor="bg-warning hover:bg-warning/90 text-warning-foreground"
            />
          </TabsContent>

          <TabsContent value="savings" className="mt-4">
            <ExpenseCategoryCard
              type="savings"
              title="Savings"
              total={totals.savings}
              expenses={savingsExpenses}
              budgetId={budget.id}
              color="border-l-success bg-success/5"
              badgeColor="bg-success/10 text-success"
              buttonColor="bg-success hover:bg-success/90 text-white"
            />
          </TabsContent>
        </Tabs>
      </div>

      {/* Uncategorized Expenses */}
      {uncategorizedExpenses.length > 0 && (
        <ModernCard className="border-l-4 border-l-muted bg-muted/5">
          <ModernCardHeader className="pb-3">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-muted/50 text-muted-foreground">
                Uncategorized
              </span>
              <span className="text-sm text-muted-foreground">
                {uncategorizedExpenses.length} {uncategorizedExpenses.length === 1 ? "item" : "items"}
              </span>
            </div>
            <div className="text-xl font-bold text-foreground">{formatCurrency(totals.uncategorized)}</div>
            <p className="text-xs text-muted-foreground mt-1">
              These expenses are not linked to any budget category
            </p>
          </ModernCardHeader>
          <ModernCardContent className="pt-0 border-t border-border">
            <ExpenseList expenses={uncategorizedExpenses} maxItems={5} />
          </ModernCardContent>
        </ModernCard>
      )}
    </>
  );
}
