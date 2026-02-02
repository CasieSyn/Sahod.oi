"use client";

import { format } from "date-fns";
import type { ExpenseWithCategory } from "@/app/(dashboard)/expenses/page";

interface ExpenseListProps {
  expenses: ExpenseWithCategory[];
  maxItems?: number;
}

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
  }).format(amount);
};

export function ExpenseList({ expenses, maxItems }: ExpenseListProps) {
  const displayExpenses = maxItems ? expenses.slice(0, maxItems) : expenses;
  const hasMore = maxItems && expenses.length > maxItems;

  if (expenses.length === 0) {
    return (
      <div className="py-6 text-center">
        <p className="text-sm text-muted-foreground">No expenses yet</p>
        <p className="text-xs text-muted-foreground mt-1">
          Click the button above to add one
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-2 pt-4">
      {displayExpenses.map((expense) => (
        <div
          key={expense.id}
          className="flex items-center justify-between py-2 px-3 rounded-md bg-background border border-border"
        >
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              {expense.category && (
                <div
                  className="size-2 rounded-full shrink-0"
                  style={{ backgroundColor: expense.category.color }}
                />
              )}
              <span className="text-sm font-medium text-foreground truncate">
                {expense.description || expense.category?.name || "Expense"}
              </span>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              {format(new Date(expense.date), "MMM d, yyyy")}
            </p>
          </div>
          <div className="text-right">
            <p className="text-sm font-semibold text-foreground">
              {formatCurrency(Number(expense.amount))}
            </p>
          </div>
        </div>
      ))}

      {hasMore && (
        <p className="text-xs text-center text-muted-foreground pt-2">
          +{expenses.length - maxItems} more expenses
        </p>
      )}
    </div>
  );
}
