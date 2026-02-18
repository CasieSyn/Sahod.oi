"use client";

import { useActionState, useEffect, useRef } from "react";
import { toast } from "sonner";
import { format } from "date-fns";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CurrencyInput } from "@/components/ui/currency-input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { recordInvestmentAsIncome } from "../actions/record-as-income";
import type { Investment, Category } from "@/types";

interface RecordAsIncomeDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  investment: Investment;
  categories: Category[];
}

export function RecordAsIncomeDialog({
  open,
  onOpenChange,
  investment,
  categories,
}: RecordAsIncomeDialogProps) {
  const [state, formAction, pending] = useActionState(recordInvestmentAsIncome, null);

  // Track last processed state to prevent duplicate toasts (React Strict Mode runs effects twice)
  const lastProcessedState = useRef<typeof state>(null);

  useEffect(() => {
    // Only process if state changed and hasn't been processed yet
    if (state && state !== lastProcessedState.current) {
      lastProcessedState.current = state;

      if (state.success) {
        toast.success("Income recorded successfully");
        onOpenChange(false);
      }
      if (state.error) {
        toast.error(state.error);
      }
    }
  }, [state, onOpenChange]);

  const fieldErrors = state?.fieldErrors || {};
  const incomeCategories = categories.filter((c) => c.type === "income");

  // Calculate total returns from children
  const totalReturns = investment.children?.reduce((sum, child) => {
    if (child.transaction_type === "dividend" || child.transaction_type === "interest") {
      return sum + Number(child.amount);
    }
    return sum;
  }, 0) || 0;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Record as Income</DialogTitle>
          <DialogDescription>
            Create a pay record for {investment.name}
          </DialogDescription>
        </DialogHeader>
        <form action={formAction} className="space-y-4">
          <input type="hidden" name="investment_id" value={investment.id} />

          <div className="space-y-2">
            <Label htmlFor="amount">Amount *</Label>
            <CurrencyInput
              id="amount"
              name="amount"
              placeholder="0.00"
              defaultValue={totalReturns > 0 ? totalReturns : ""}
              disabled={pending}
              className={fieldErrors.amount ? "border-destructive" : ""}
            />
            {totalReturns > 0 && (
              <p className="text-xs text-muted-foreground">
                Suggested: Total returns of ₱{totalReturns.toLocaleString("en-PH", { minimumFractionDigits: 2 })}
              </p>
            )}
            {fieldErrors.amount && (
              <p className="text-sm text-destructive">{fieldErrors.amount}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="date">Date *</Label>
            <Input
              id="date"
              name="date"
              type="date"
              defaultValue={format(new Date(), "yyyy-MM-dd")}
              disabled={pending}
              className={fieldErrors.date ? "border-destructive" : ""}
            />
            {fieldErrors.date && (
              <p className="text-sm text-destructive">{fieldErrors.date}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="category_id">Category</Label>
            <Select name="category_id">
              <SelectTrigger>
                <SelectValue placeholder="Select category (optional)" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectLabel>Income Categories</SelectLabel>
                  {incomeCategories.map((category) => (
                    <SelectItem key={category.id} value={category.id}>
                      <div className="flex items-center gap-2">
                        <div
                          className="size-3 rounded-full"
                          style={{ backgroundColor: category.color }}
                        />
                        {category.name}
                      </div>
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              name="description"
              placeholder="Optional description..."
              defaultValue={`Income from ${investment.name}`}
              rows={2}
              disabled={pending}
            />
          </div>

          <div className="flex flex-col-reverse sm:flex-row gap-2 sm:justify-end pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={pending}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={pending}>
              {pending ? "Recording..." : "Record Income"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
