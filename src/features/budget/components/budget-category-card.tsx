"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronDown, ChevronUp, Plus, Pencil, ArrowRight } from "lucide-react";
import { ModernCard, ModernCardContent, ModernCardHeader } from "@/components/ui/modern-card";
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
  needs: "border-l-primary bg-primary/5",
  wants: "border-l-warning bg-warning/5",
  savings: "border-l-success bg-success/5",
};

const typeBadgeColors = {
  needs: "bg-primary/10 text-primary",
  wants: "bg-warning/10 text-warning",
  savings: "bg-success/10 text-success",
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

  const isSavings = type === "savings";

  // For savings: show "Above goal" when exceeding, otherwise "Until goal"
  // For needs/wants: show "Left"
  const getSecondaryLabel = () => {
    if (isSavings) {
      if (allocation.remaining < 0) {
        return { label: "Above goal", value: Math.abs(allocation.remaining) };
      }
      return { label: "Until goal", value: allocation.remaining };
    }
    return { label: "Left", value: allocation.remaining };
  };

  const secondaryInfo = getSecondaryLabel();

  return (
    <ModernCard className={`border-l-4 ${typeColors[type]}`}>
      <ModernCardHeader className="pb-3">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <span className={`text-xs font-semibold uppercase tracking-wider px-2 py-0.5 rounded ${typeBadgeColors[type]}`}>
              {typeLabels[type]}
            </span>
            <span className="text-sm text-muted-foreground">{percentage}%</span>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="size-7"
            onClick={() => setIsExpanded(!isExpanded)}
          >
            {isExpanded ? <ChevronUp className="size-4" /> : <ChevronDown className="size-4" />}
          </Button>
        </div>
        <div className="text-2xl font-bold text-foreground">{formatCurrency(allocation.allocated)}</div>
        <BudgetProgressBar
          spent={allocation.spent}
          allocated={allocation.allocated}
          size="md"
          type={type}
        />
        <div className="flex justify-between text-xs text-muted-foreground mt-2">
          <span>
            {isSavings ? "Saved" : "Spent"}:{" "}
            <span className="font-medium text-foreground">{formatCurrency(allocation.spent)}</span>
          </span>
          <span>
            {secondaryInfo.label}:{" "}
            <span className="font-medium text-foreground">{formatCurrency(secondaryInfo.value)}</span>
          </span>
        </div>
      </ModernCardHeader>

      {isExpanded && (
        <ModernCardContent className="pt-0 border-t border-border">
          <div className="space-y-3 pt-4">
            {subCategories.length > 0 && (
              <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Categories
              </div>
            )}

            {subCategories.map((category) => {
              const subAllocated = allocation.allocated * (category.percentage / 100);
              const subSpent = subCategorySpending[category.id] || 0;

              return (
                <div
                  key={category.id}
                  className="rounded-md border border-border bg-background p-3 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div
                        className="size-2.5 rounded-full"
                        style={{ backgroundColor: category.color }}
                      />
                      <span className="text-sm font-medium text-foreground">{category.name}</span>
                      <span className="text-xs text-muted-foreground">
                        {category.percentage}%
                      </span>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="size-7 text-muted-foreground hover:text-foreground"
                      onClick={() => setEditingCategory(category)}
                      title="Edit category"
                    >
                      <Pencil className="size-3" />
                    </Button>
                  </div>
                  <div className="text-sm font-semibold text-foreground">
                    {formatCurrency(subAllocated)}
                  </div>
                  <BudgetProgressBar
                    spent={subSpent}
                    allocated={subAllocated}
                    size="sm"
                    type={type}
                  />
                  <div className="text-xs text-muted-foreground">
                    {isSavings ? "Saved" : "Spent"}: <span className="font-medium">{formatCurrency(subSpent)}</span>
                  </div>
                </div>
              );
            })}

            <Button
              variant="outline"
              size="sm"
              className="w-full gap-1.5 text-muted-foreground hover:text-foreground"
              onClick={() => setShowAddForm(true)}
            >
              <Plus className="size-3.5" />
              Add Category
            </Button>

            {/* View Expenses Link */}
            <Link
              href="/expenses"
              className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors py-2"
            >
              {isSavings ? "View Savings" : "View Expenses"}
              <ArrowRight className="size-3" />
            </Link>
          </div>

          {/* Add Category Form Dialog */}
          {showAddForm && (
            <BudgetCategoryForm
              budgetId={budgetId}
              type={type}
              onClose={() => setShowAddForm(false)}
            />
          )}

          {/* Edit Category Form Dialog */}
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
