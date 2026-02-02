"use client";

import { useActionState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CurrencyInput } from "@/components/ui/currency-input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { createBudgetExpense } from "../actions/create-budget-expense";
import type { BudgetCategory } from "@/types";

interface BudgetExpenseFormProps {
  budgetCategory: BudgetCategory;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const typeLabels = {
  needs: "Needs",
  wants: "Wants",
  savings: "Savings",
};

export function BudgetExpenseForm({
  budgetCategory,
  open,
  onOpenChange,
}: BudgetExpenseFormProps) {
  const [state, formAction, isPending] = useActionState(createBudgetExpense, null);

  useEffect(() => {
    if (state?.success) {
      onOpenChange(false);
    }
  }, [state, onOpenChange]);

  // Get today's date in YYYY-MM-DD format
  const today = new Date().toISOString().split("T")[0];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Add Expense</DialogTitle>
          <DialogDescription>
            Adding expense to:{" "}
            <span className="font-medium text-foreground">
              {budgetCategory.name}
            </span>{" "}
            <span className="text-muted-foreground">
              ({typeLabels[budgetCategory.type]})
            </span>
          </DialogDescription>
        </DialogHeader>

        <form action={formAction} className="space-y-4">
          <input
            type="hidden"
            name="budget_category_id"
            value={budgetCategory.id}
          />

          {/* Amount */}
          <div className="space-y-2">
            <Label htmlFor="amount">Amount *</Label>
            <CurrencyInput
              id="amount"
              name="amount"
              placeholder="0.00"
              required
              autoFocus
            />
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="description">
              Description{" "}
              <span className="text-muted-foreground">(optional)</span>
            </Label>
            <Textarea
              id="description"
              name="description"
              placeholder="e.g., Weekly groceries"
              rows={2}
              maxLength={200}
            />
          </div>

          {/* Date */}
          <div className="space-y-2">
            <Label htmlFor="date">Date *</Label>
            <Input
              id="date"
              name="date"
              type="date"
              defaultValue={today}
              required
            />
          </div>

          {/* Error Message */}
          {state?.error && (
            <p className="text-sm text-destructive">{state.error}</p>
          )}

          {/* Actions */}
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? "Adding..." : "Add Expense"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
