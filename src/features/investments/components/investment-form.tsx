"use client";

import { useActionState, useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Bell } from "lucide-react";
import { createInvestment, updateInvestment } from "../actions/manage-investments";
import type { Investment } from "@/types";
import { format } from "date-fns";

interface InvestmentFormProps {
  investment?: Investment;
  parentInvestments?: Investment[];
  onSuccess?: () => void;
  onCancel?: () => void;
}

const investmentTypeLabels = {
  stocks: "Stocks",
  crypto: "Cryptocurrency",
  real_estate: "Real Estate",
  bonds: "Bonds",
  mutual_funds: "Mutual Funds",
  business: "Business",
  other: "Other",
};

const transactionTypeLabels = {
  buy: "Buy/Purchase",
  sell: "Sell",
  dividend: "Dividend",
  interest: "Interest",
};

export function InvestmentForm({ investment, parentInvestments = [], onSuccess, onCancel }: InvestmentFormProps) {
  const action = investment
    ? updateInvestment.bind(null, investment.id)
    : createInvestment;

  const [state, formAction, pending] = useActionState(action, null);
  const [parentInvestmentId, setParentInvestmentId] = useState(investment?.parent_investment_id || "none");
  const [notes, setNotes] = useState(investment?.notes || "");

  useEffect(() => {
    if (state?.success) {
      toast.success(investment ? "Investment updated successfully" : "Investment added successfully");
      onSuccess?.();
    }
    if (state?.error) {
      toast.error(state.error);
    }
  }, [state, onSuccess, investment]);

  // Format date for date input
  const defaultDate = investment
    ? format(new Date(investment.transaction_date), "yyyy-MM-dd")
    : format(new Date(), "yyyy-MM-dd");

  // Show auto-reminder info if it's a parent investment with notes containing "monthly" or "payout"
  const hasMonthlyPayout = notes.toLowerCase().includes("monthly") ||
                           notes.toLowerCase().includes("pay-out") ||
                           notes.toLowerCase().includes("payout");
  const willCreateReminder = parentInvestmentId === "none" && hasMonthlyPayout;

  // Field errors
  const fieldErrors = state?.fieldErrors || {};

  return (
    <form action={formAction} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="name">Investment Name *</Label>
        <Input
          id="name"
          name="name"
          placeholder="e.g., Apple Stock, Bitcoin, Rental Property"
          defaultValue={investment?.name}
          disabled={pending}
          className={fieldErrors.name ? "border-destructive" : ""}
          aria-invalid={!!fieldErrors.name}
        />
        {fieldErrors.name && (
          <p className="text-sm text-destructive">{fieldErrors.name}</p>
        )}
      </div>

      {parentInvestments.length > 0 && (
        <div className="space-y-2">
          <Label htmlFor="parent_investment_id">Link to Parent Investment (Optional)</Label>
          <Select
            name="parent_investment_id"
            defaultValue={investment?.parent_investment_id || "none"}
            disabled={pending}
            onValueChange={setParentInvestmentId}
          >
            <SelectTrigger>
              <SelectValue placeholder="None (standalone investment)" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="none">None (standalone investment)</SelectItem>
              {parentInvestments.map((parent) => (
                <SelectItem key={parent.id} value={parent.id}>
                  {parent.name} - ₱{parent.amount.toLocaleString("en-PH")}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <p className="text-xs text-muted-foreground">
            Link interest/dividend payments to their capital investment
          </p>
        </div>
      )}

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="investment_type">Investment Type *</Label>
          <Select
            name="investment_type"
            defaultValue={investment?.investment_type || "stocks"}
            disabled={pending}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select type" />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(investmentTypeLabels).map(([value, label]) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="transaction_type">Transaction Type *</Label>
          <Select
            name="transaction_type"
            defaultValue={investment?.transaction_type || "buy"}
            disabled={pending}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select type" />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(transactionTypeLabels).map(([value, label]) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {willCreateReminder && (
        <div className="flex items-start gap-3 p-3 text-sm bg-emerald/10 border border-emerald/20 rounded-lg">
          <Bell className="size-5 text-emerald shrink-0 mt-0.5" />
          <div>
            <p className="font-medium text-emerald">Auto-Reminder Enabled</p>
            <p className="text-muted-foreground mt-1">
              A monthly recurring reminder will be automatically created for this investment payout.
              You can manage it in the Reminders section.
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="amount">Amount (₱) *</Label>
          <Input
            id="amount"
            name="amount"
            type="number"
            step="0.01"
            min="0"
            placeholder="0.00"
            defaultValue={investment?.amount}
            disabled={pending}
            className={fieldErrors.amount ? "border-destructive" : ""}
            aria-invalid={!!fieldErrors.amount}
          />
          {fieldErrors.amount && (
            <p className="text-sm text-destructive">{fieldErrors.amount}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="current_value">Current Value (₱)</Label>
          <Input
            id="current_value"
            name="current_value"
            type="number"
            step="0.01"
            min="0"
            placeholder="0.00"
            defaultValue={investment?.current_value || ""}
            disabled={pending}
            className={fieldErrors.current_value ? "border-destructive" : ""}
          />
          <p className="text-xs text-muted-foreground">
            Leave empty if same as amount
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="transaction_date">Transaction Date *</Label>
          <Input
            id="transaction_date"
            name="transaction_date"
            type="date"
            defaultValue={defaultDate}
            disabled={pending}
            className={fieldErrors.transaction_date ? "border-destructive" : ""}
          />
          {fieldErrors.transaction_date && (
            <p className="text-sm text-destructive">{fieldErrors.transaction_date}</p>
          )}
        </div>

        {/* Start Date - only for parent investments */}
        {parentInvestmentId === "none" && (
          <div className="space-y-2">
            <Label htmlFor="start_date">Date Started Investing</Label>
            <Input
              id="start_date"
              name="start_date"
              type="date"
              defaultValue={investment?.start_date || defaultDate}
              disabled={pending}
            />
            <p className="text-xs text-muted-foreground">
              When the investment term begins
            </p>
          </div>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="notes">Notes</Label>
        <Textarea
          id="notes"
          name="notes"
          placeholder="e.g., '12-month contract @ 30% monthly, total pay-out ₱180,000'"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          disabled={pending}
          rows={3}
        />
        <p className="text-xs text-muted-foreground">
          Tip: Include &quot;monthly&quot; or &quot;pay-out&quot; to automatically create reminders
        </p>
      </div>

      <div className="flex gap-2 justify-end">
        {onCancel && (
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={pending}
          >
            Cancel
          </Button>
        )}
        <Button type="submit" disabled={pending}>
          {pending
            ? investment
              ? "Updating..."
              : "Creating..."
            : investment
            ? "Update Investment"
            : "Add Investment"}
        </Button>
      </div>
    </form>
  );
}
