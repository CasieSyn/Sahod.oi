"use client";

import { useActionState, useState, useEffect, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CurrencyInput } from "@/components/ui/currency-input";
import { Label } from "@/components/ui/label";
import { ModernCard, ModernCardContent, ModernCardHeader, ModernCardTitle } from "@/components/ui/modern-card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { createQuickDeduction } from "../actions/create-quick-deduction";
import { TrendingDown } from "lucide-react";
import type { PayRecord, Category } from "@/types";
import { ADDITIONAL_PAY_TYPES } from "../constants/additional-pay";

interface QuickDeductionsProps {
  salaryRecords?: PayRecord[];
  categories?: Category[];
}

export function QuickDeductions({ salaryRecords = [], categories = [] }: QuickDeductionsProps) {
  const deductionCategories = categories.filter(c => c.type === "deduction");

  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedDeduction, setSelectedDeduction] = useState<Category | null>(null);
  const [customAmount, setCustomAmount] = useState("");
  const [description, setDescription] = useState("");
  const [selectedSalary, setSelectedSalary] = useState<string>("");
  const [state, formAction] = useActionState(createQuickDeduction, null);
  const [isPending, startTransition] = useTransition();

  const today = new Date().toISOString().split("T")[0];

  // Filter to only show basic salary records (income records that are not additional pay types)
  const basicSalaryRecords = salaryRecords.filter(
    (record) =>
      record.type === "income" &&
      !record.parent_record_id &&
      !ADDITIONAL_PAY_TYPES.includes(record.category?.name as typeof ADDITIONAL_PAY_TYPES[number])
  );

  useEffect(() => {
    if (state?.success) {
      setDialogOpen(false);
      setSelectedDeduction(null);
      setCustomAmount("");
      setDescription("");
      setSelectedSalary("");
    }
  }, [state]);

  const openDialog = (category: Category) => {
    setSelectedDeduction(category);
    if (category.default_amount !== null && category.default_amount !== undefined) {
      setCustomAmount(category.default_amount.toString());
    } else {
      setCustomAmount("");
    }
    setDescription("");
    setSelectedSalary("");
    setDialogOpen(true);
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selectedDeduction || !customAmount) return;

    const formData = new FormData();
    formData.append("deductionType", selectedDeduction.name);
    formData.append("amount", customAmount);
    formData.append("date", today);
    if (description) {
      formData.append("description", description);
    }
    if (selectedSalary && selectedSalary !== "none") {
      formData.append("parentRecordId", selectedSalary);
    }
    startTransition(() => {
      formAction(formData);
    });
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-PH", {
      style: "currency",
      currency: "PHP",
    }).format(amount);
  };

  return (
    <>
      <ModernCard>
        <ModernCardHeader className="pb-3">
          <div className="flex items-start justify-between">
            <div>
              <ModernCardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Quick Deductions</ModernCardTitle>
              <p className="text-sm text-muted-foreground mt-0.5">Add common deductions quickly</p>
            </div>
            <div className="rounded-lg bg-danger/10 p-2">
              <TrendingDown className="size-4 text-danger" />
            </div>
          </div>
        </ModernCardHeader>
        <ModernCardContent>
          <div className="flex flex-wrap gap-2">
            {deductionCategories.map((category) => (
              <Button
                key={category.id}
                variant="outline"
                size="sm"
                disabled={isPending}
                onClick={() => openDialog(category)}
                className="gap-1.5 hover:bg-muted/50 transition-colors"
                style={{ borderColor: `${category.color}40` }}
              >
                <div className="size-2 rounded-full" style={{ backgroundColor: category.color }} />
                <span className="text-sm">{category.name}</span>
                {category.default_amount !== null && category.default_amount !== undefined && (
                  <span className="text-xs text-muted-foreground">₱{category.default_amount.toFixed(0)}</span>
                )}
              </Button>
            ))}
          </div>
          {deductionCategories.length === 0 && (
            <p className="text-sm text-muted-foreground">No deduction categories found. Create one first.</p>
          )}
          {state?.error && (
            <p className="mt-2 text-sm text-destructive">{state.error}</p>
          )}
        </ModernCardContent>
      </ModernCard>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>Add {selectedDeduction?.name}</DialogTitle>
            <DialogDescription>
              Add {selectedDeduction?.name} deduction and optionally link to a salary.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="deduction-amount">Amount</Label>
              <CurrencyInput
                id="deduction-amount"
                placeholder="0.00"
                value={customAmount}
                onValueChange={setCustomAmount}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="deduction-description">Description (optional)</Label>
              <Input
                id="deduction-description"
                type="text"
                placeholder={`${selectedDeduction?.name} contribution`}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
            {basicSalaryRecords.length > 0 && (
              <div className="space-y-2">
                <Label htmlFor="link-salary">Link to Salary (optional)</Label>
                <Select value={selectedSalary} onValueChange={setSelectedSalary}>
                  <SelectTrigger id="link-salary">
                    <SelectValue placeholder="No link (standalone)" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">No link (standalone)</SelectItem>
                    {basicSalaryRecords.map((record) => (
                      <SelectItem key={record.id} value={record.id}>
                        {record.category?.name || "Salary"} - {formatCurrency(record.amount)} ({record.date})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isPending || !customAmount}>
                {isPending ? "Adding..." : `Add ${selectedDeduction?.name}`}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
