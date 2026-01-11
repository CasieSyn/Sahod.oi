"use client";

import { useState, useEffect } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BudgetCategoryCard } from "./budget-category-card";
import type { Budget, BudgetCategory, BudgetStats } from "@/types";

interface BudgetOverviewProps {
  budget: Budget;
  stats: BudgetStats;
  categories: BudgetCategory[];
  subCategorySpending: Record<string, number>;
}

export function BudgetOverview({
  budget,
  stats,
  categories,
  subCategorySpending,
}: BudgetOverviewProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const needsCategories = categories.filter((c) => c.type === "needs");
  const wantsCategories = categories.filter((c) => c.type === "wants");
  const savingsCategories = categories.filter((c) => c.type === "savings");

  // Desktop: 3-column grid
  const DesktopView = () => (
    <div className="hidden md:grid md:grid-cols-3 gap-4">
      <BudgetCategoryCard
        type="needs"
        percentage={budget.needs_percentage}
        allocation={stats.needs}
        subCategories={needsCategories}
        budgetId={budget.id}
        subCategorySpending={subCategorySpending}
      />
      <BudgetCategoryCard
        type="wants"
        percentage={budget.wants_percentage}
        allocation={stats.wants}
        subCategories={wantsCategories}
        budgetId={budget.id}
        subCategorySpending={subCategorySpending}
      />
      <BudgetCategoryCard
        type="savings"
        percentage={budget.savings_percentage}
        allocation={stats.savings}
        subCategories={savingsCategories}
        budgetId={budget.id}
        subCategorySpending={subCategorySpending}
      />
    </div>
  );

  // Mobile: Tabs
  const MobileView = () => {
    if (!mounted) {
      return (
        <div className="md:hidden space-y-4">
          <div className="h-10 bg-muted rounded-lg animate-pulse" />
          <div className="h-64 bg-muted rounded-lg animate-pulse" />
        </div>
      );
    }

    return (
      <Tabs defaultValue="needs" className="md:hidden">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="needs">Needs</TabsTrigger>
          <TabsTrigger value="wants">Wants</TabsTrigger>
          <TabsTrigger value="savings">Savings</TabsTrigger>
        </TabsList>
        <TabsContent value="needs" className="mt-4">
          <BudgetCategoryCard
            type="needs"
            percentage={budget.needs_percentage}
            allocation={stats.needs}
            subCategories={needsCategories}
            budgetId={budget.id}
            subCategorySpending={subCategorySpending}
          />
        </TabsContent>
        <TabsContent value="wants" className="mt-4">
          <BudgetCategoryCard
            type="wants"
            percentage={budget.wants_percentage}
            allocation={stats.wants}
            subCategories={wantsCategories}
            budgetId={budget.id}
            subCategorySpending={subCategorySpending}
          />
        </TabsContent>
        <TabsContent value="savings" className="mt-4">
          <BudgetCategoryCard
            type="savings"
            percentage={budget.savings_percentage}
            allocation={stats.savings}
            subCategories={savingsCategories}
            budgetId={budget.id}
            subCategorySpending={subCategorySpending}
          />
        </TabsContent>
      </Tabs>
    );
  };

  return (
    <>
      <DesktopView />
      <MobileView />
    </>
  );
}
