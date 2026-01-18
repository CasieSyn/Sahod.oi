"use client";

import { useActionState, useState, useEffect, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
import { createQuickAdditionalPay } from "../actions/create-quick-additional-pay";
import { ADDITIONAL_PAY_TYPES } from "../constants/additional-pay";
import { Plus } from "lucide-react";
import type { PayRecord, Category } from "@/types";

interface QuickAdditionalPayProps {
  salaryRecords?: PayRecord[];
  categories?: Category[];
}

export function QuickAdditionalPay({ salaryRecords = [], categories = [] }: QuickAdditionalPayProps) {
  const incomeCategories = categories.filter(c => c.type === "income");

  const [dialogOpen, setDialogOpen] = useState(false);
  const [payType, setPayType] = useState<string>("");
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [selectedSalary, setSelectedSalary] = useState<string>("");
  const [state, formAction] = useActionState(createQuickAdditionalPay, null);
  const [isPending, startTransition] = useTransition();

  const today = new Date().toISOString().split("T")[0];

  // Filter to only show basic salary records (income records that are not additional pay types)
  const basicSalaryRecords = salaryRecords.filter(
    (record) =>
      record.type === "income" &&
      !ADDITIONAL_PAY_TYPES.includes(record.category?.name as typeof ADDITIONAL_PAY_TYPES[number])
  );

  const selectedCategory = incomeCategories.find(c => c.id === payType);

  useEffect(() => {
    if (state?.success) {
      setDialogOpen(false);
      setPayType("");
      setAmount("");
      setDescription("");
      setSelectedSalary("");
    }
  }, [state]);

  useEffect(() => {
    if (selectedCategory?.default_amount !== null && selectedCategory?.default_amount !== undefined) {
      setAmount(selectedCategory.default_amount.toString());
    } else {
      setAmount("");
    }
  }, [selectedCategory]);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!payType || !amount) return;

    const formData = new FormData();
    formData.append("payType", payType);
    formData.append("amount", amount);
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
          <ModernCardTitle className="text-base font-medium">Quick Add Additional Pay</ModernCardTitle>
        </ModernCardHeader>
        <ModernCardContent>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setDialogOpen(true)}
            className="gap-1.5 border-green-500"
          >
            <Plus className="size-3 text-green-500" />
            <span>Add Additional Pay</span>
          </Button>
          {state?.error && (
            <p className="mt-2 text-sm text-destructive">{state.error}</p>
          )}
        </ModernCardContent>
      </ModernCard>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>Add Additional Pay</DialogTitle>
            <DialogDescription>
              Select the type and enter the amount.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="pay-type">Type</Label>
              <Select value={payType} onValueChange={setPayType}>
                <SelectTrigger id="pay-type">
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  {incomeCategories.map((category) => (
                    <SelectItem key={category.id} value={category.id}>
                      <div className="flex items-center gap-2">
                        <div
                          className="size-2 rounded-full"
                          style={{ backgroundColor: category.color }}
                        />
                        {category.name}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="additional-amount">Amount (₱)</Label>
              <Input
                id="additional-amount"
                type="number"
                step="0.01"
                min="0.01"
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="additional-description">Description (optional)</Label>
              <Input
                id="additional-description"
                type="text"
                placeholder="e.g., Performance bonus"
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
              <Button type="submit" disabled={isPending || !payType || !amount}>
                {isPending ? "Adding..." : "Add"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
