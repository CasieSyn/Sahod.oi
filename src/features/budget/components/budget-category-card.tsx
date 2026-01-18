"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp, Plus, Pencil } from "lucide-react";
import { ModernCard, ModernCardContent, ModernCardHeader, ModernCardTitle } from "@/components/ui/modern-card";
import { Button } from "@/components/ui/button";
import { BudgetProgressBar } from "./budget-progress-bar";
import { BudgetCategoryForm } from "./budget-category-form";
import type { BudgetCategory, BudgetAllocation } from "@/types";

interface BudgetCategoryCardProps {
  type: "needs" | "wants" | "savings";
  percentage: number;
  allocation: BudgetAllocation;
  subCategories: BudgetCategory[];
  budgetId: string;
  subCategorySpending: Record<string, number>;
}

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
  }).format(amount);
};

const typeColors = {
  needs: "border-l-primary",
  wants: "border-l-chart-4",
  savings: "border-l-emerald",
};

const typeLabels = {
  needs: "Needs",
  wants: "Wants",
  savings: "Savings",
};

export function BudgetCategoryCard({
  type,
  percentage,
  allocation,
  subCategories,
  budgetId,
  subCategorySpending,
}: BudgetCategoryCardProps) {
  const [isExpanded, setIsExpanded] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingCategory, setEditingCategory] = useState<BudgetCategory | null>(null);

  return (
    <ModernCard className={`border-l-4 ${typeColors[type]}`}>
      <ModernCardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <ModernCardTitle className="text-lg font-semibold">
            {typeLabels[type]} ({percentage}%)
          </ModernCardTitle>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsExpanded(!isExpanded)}
          >
            {isExpanded ? <ChevronUp className="size-4" /> : <ChevronDown className="size-4" />}
          </Button>
        </div>
        <div className="text-2xl font-bold">{formatCurrency(allocation.allocated)}</div>
        <BudgetProgressBar
          spent={allocation.spent}
          allocated={allocation.allocated}
          size="md"
        />
        <div className="flex justify-between text-sm text-muted-foreground">
          <span>Spent: {formatCurrency(allocation.spent)}</span>
          <span>Left: {formatCurrency(allocation.remaining)}</span>
        </div>
      </ModernCardHeader>

      {isExpanded && (
        <ModernCardContent className="pt-2">
          <div className="space-y-3">
            {subCategories.length > 0 && (
              <div className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                Sub-budgets
              </div>
            )}

            {subCategories.map((category) => {
              const subAllocated = allocation.allocated * (category.percentage / 100);
              const subSpent = subCategorySpending[category.id] || 0;

              return (
                <div
                  key={category.id}
                  className="rounded-lg border p-3 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div
                        className="size-3 rounded-full"
                        style={{ backgroundColor: category.color }}
                      />
                      <span className="font-medium">{category.name}</span>
                      <span className="text-xs text-muted-foreground">
                        ({category.percentage}%)
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="size-7"
                        onClick={() => setEditingCategory(category)}
                      >
                        <Pencil className="size-3" />
                      </Button>
                    </div>
                  </div>
                  <div className="text-sm font-medium">
                    {formatCurrency(subAllocated)}
                  </div>
                  <BudgetProgressBar
                    spent={subSpent}
                    allocated={subAllocated}
                    size="sm"
                  />
                  <div className="text-xs text-muted-foreground">
                    Spent: {formatCurrency(subSpent)}
                  </div>
                </div>
              );
            })}

            <Button
              variant="outline"
              size="sm"
              className="w-full gap-1"
              onClick={() => setShowAddForm(true)}
            >
              <Plus className="size-3" />
              Add Sub-budget
            </Button>
          </div>

          {/* Add Form Dialog */}
          {showAddForm && (
            <BudgetCategoryForm
              budgetId={budgetId}
              type={type}
              onClose={() => setShowAddForm(false)}
            />
          )}

          {/* Edit Form Dialog */}
          {editingCategory && (
            <BudgetCategoryForm
              budgetId={budgetId}
              type={type}
              category={editingCategory}
              onClose={() => setEditingCategory(null)}
            />
          )}
        </ModernCardContent>
      )}
    </ModernCard>
  );
}
