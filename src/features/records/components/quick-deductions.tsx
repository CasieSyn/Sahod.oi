"use client";

import { useActionState, useState, useEffect, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import { DEDUCTION_PRESETS } from "../constants/deductions";
import { Minus } from "lucide-react";
import type { PayRecord } from "@/types";
import { ADDITIONAL_PAY_TYPES } from "../constants/additional-pay";

const DEDUCTION_ITEMS = [
  { name: "SSS", amount: DEDUCTION_PRESETS.SSS, color: "#ef4444" },
  { name: "PhilHealth", amount: DEDUCTION_PRESETS.PhilHealth, color: "#f97316" },
  { name: "Pag-IBIG", amount: DEDUCTION_PRESETS["Pag-IBIG"], color: "#eab308" },
  { name: "Adjustment", amount: null, color: "#6b7280" },
] as const;

interface QuickDeductionsProps {
  salaryRecords?: PayRecord[];
}

export function QuickDeductions({ salaryRecords = [] }: QuickDeductionsProps) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedDeduction, setSelectedDeduction] = useState<typeof DEDUCTION_ITEMS[number] | null>(null);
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

  const openDialog = (item: typeof DEDUCTION_ITEMS[number]) => {
    setSelectedDeduction(item);
    if (item.amount !== null) {
      setCustomAmount(item.amount.toString());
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
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-medium">Quick Add Deductions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {DEDUCTION_ITEMS.map((item) => (
              <Button
                key={item.name}
                variant="outline"
                size="sm"
                disabled={isPending}
                onClick={() => openDialog(item)}
                className="gap-1.5"
                style={{ borderColor: item.color }}
              >
                <Minus className="size-3" style={{ color: item.color }} />
                <span>{item.name}</span>
                {item.amount !== null && (
                  <span className="text-muted-foreground">₱{item.amount.toFixed(2)}</span>
                )}
              </Button>
            ))}
          </div>
          {state?.error && (
            <p className="mt-2 text-sm text-destructive">{state.error}</p>
          )}
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>Add {selectedDeduction?.name}</DialogTitle>
            <DialogDescription>
              {selectedDeduction?.name === "Adjustment"
                ? "Enter the adjustment amount and optional description."
                : `Add ${selectedDeduction?.name} deduction and optionally link to a salary.`}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="deduction-amount">Amount (₱)</Label>
              <Input
                id="deduction-amount"
                type="number"
                step="0.01"
                min="0.01"
                placeholder="0.00"
                value={customAmount}
                onChange={(e) => setCustomAmount(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="deduction-description">Description (optional)</Label>
              <Input
                id="deduction-description"
                type="text"
                placeholder={selectedDeduction?.name === "Adjustment" ? "e.g., Late deduction" : `${selectedDeduction?.name} contribution`}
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
