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
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { createQuickReturn } from "../actions/manage-investments";
import type { Investment } from "@/types";

interface QuickReturnDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  parentInvestment: Investment;
}

const returnTypes = [
  { value: "dividend", label: "Dividend" },
  { value: "interest", label: "Interest" },
  { value: "sell", label: "Sell/Liquidation" },
];

export function QuickReturnDialog({
  open,
  onOpenChange,
  parentInvestment,
}: QuickReturnDialogProps) {
  const action = createQuickReturn.bind(null, parentInvestment.id);
  const [state, formAction, pending] = useActionState(action, null);

  // Track last processed state to prevent duplicate toasts (React Strict Mode runs effects twice)
  const lastProcessedState = useRef<typeof state>(null);

  useEffect(() => {
    // Only process if state changed and hasn't been processed yet
    if (state && state !== lastProcessedState.current) {
      lastProcessedState.current = state;

      if (state.success) {
        toast.success("Return added successfully");
        onOpenChange(false);
      }
      if (state.error) {
        toast.error(state.error);
      }
    }
  }, [state, onOpenChange]);

  const fieldErrors = state?.fieldErrors || {};

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Add Return/Payout</DialogTitle>
          <DialogDescription>
            Record a return from {parentInvestment.name}
          </DialogDescription>
        </DialogHeader>
        <form action={formAction} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="transaction_type">Type *</Label>
            <Select name="transaction_type" defaultValue="dividend">
              <SelectTrigger className={fieldErrors.transaction_type ? "border-destructive" : ""}>
                <SelectValue placeholder="Select type" />
              </SelectTrigger>
              <SelectContent>
                {returnTypes.map((type) => (
                  <SelectItem key={type.value} value={type.value}>
                    {type.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {fieldErrors.transaction_type && (
              <p className="text-sm text-destructive">{fieldErrors.transaction_type}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="amount">Amount *</Label>
            <CurrencyInput
              id="amount"
              name="amount"
              placeholder="0.00"
              disabled={pending}
              className={fieldErrors.amount ? "border-destructive" : ""}
            />
            {fieldErrors.amount && (
              <p className="text-sm text-destructive">{fieldErrors.amount}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="transaction_date">Date *</Label>
            <Input
              id="transaction_date"
              name="transaction_date"
              type="date"
              defaultValue={format(new Date(), "yyyy-MM-dd")}
              disabled={pending}
              className={fieldErrors.transaction_date ? "border-destructive" : ""}
            />
            {fieldErrors.transaction_date && (
              <p className="text-sm text-destructive">{fieldErrors.transaction_date}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Notes</Label>
            <Textarea
              id="notes"
              name="notes"
              placeholder="Optional notes..."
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
              {pending ? "Adding..." : "Add Return"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
