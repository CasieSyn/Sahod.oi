"use client";

import { useActionState, useEffect, useState, useRef } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CurrencyInput } from "@/components/ui/currency-input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Bell, TriangleAlert } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
  profit_share_12m: "Profit-Share Contract (12 months)",
  profit_share_16m: "Profit-Share Contract (16 months)",
  other: "Other",
};

const transactionTypeLabels = {
  buy: "Buy/Purchase",
  sell: "Sell",
  dividend: "Dividend",
  interest: "Interest",
};

const durationOptions = [
  { value: "3", label: "3 months" },
  { value: "6", label: "6 months" },
  { value: "12", label: "12 months (1 year)" },
  { value: "16", label: "16 months" },
  { value: "24", label: "24 months (2 years)" },
  { value: "36", label: "36 months (3 years)" },
  { value: "60", label: "60 months (5 years)" },
];

export function InvestmentForm({ investment, parentInvestments = [], onSuccess, onCancel }: InvestmentFormProps) {
  const action = investment ? updateInvestment.bind(null, investment.id) : createInvestment;

  const [state, formAction, pending] = useActionState(action, null);
  const [parentInvestmentId, setParentInvestmentId] = useState(investment?.parent_investment_id || "none");
  const [notes, setNotes] = useState(investment?.notes || "");
  const [autoCreateReminder, setAutoCreateReminder] = useState(investment?.auto_create_reminder || false);
  const [reminderDuration, setReminderDuration] = useState(String(investment?.reminder_duration_months || 12));
  const [showRemoveWarning, setShowRemoveWarning] = useState(false);

  // Whether the investment originally had a linked reminder (for warning on toggle off)
  const hadExistingReminder = investment?.auto_create_reminder === true;

  // Track last processed state to prevent duplicate toasts (React Strict Mode runs effects twice)
  const lastProcessedState = useRef<typeof state>(null);

  useEffect(() => {
    // Only process if state changed and hasn't been processed yet
    if (state && state !== lastProcessedState.current) {
      lastProcessedState.current = state;

      if (state.success) {
        toast.success(investment ? "Investment updated successfully" : "Investment added successfully");
        onSuccess?.();
      }
      if (state.error) {
        toast.error(state.error);
      }
    }
  }, [state, onSuccess, investment]);

  // Format date for date input
  const defaultDate = investment
    ? format(new Date(investment.transaction_date), "yyyy-MM-dd")
    : format(new Date(), "yyyy-MM-dd");

  // Field errors
  const fieldErrors = state?.fieldErrors || {};

  // Only show reminder options for parent investments (standalone)
  const isParentInvestment = parentInvestmentId === "none";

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
        {fieldErrors.name && <p className="text-sm text-destructive">{fieldErrors.name}</p>}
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
          <p className="text-xs text-muted-foreground">Link interest/dividend payments to their capital investment</p>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
        <div className="space-y-2">
          <Label htmlFor="investment_type">Investment Type *</Label>
          <Select name="investment_type" defaultValue={investment?.investment_type || "stocks"} disabled={pending}>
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
          <Select name="transaction_type" defaultValue={investment?.transaction_type || "buy"} disabled={pending}>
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

      <div className="space-y-2">
        <Label htmlFor="amount">{isParentInvestment ? "Amount *" : "Amount Received *"}</Label>
        <CurrencyInput
          id="amount"
          name="amount"
          placeholder="0.00"
          defaultValue={investment?.amount}
          disabled={pending}
          className={fieldErrors.amount ? "border-destructive" : ""}
          aria-invalid={!!fieldErrors.amount}
        />
        {fieldErrors.amount && <p className="text-sm text-destructive">{fieldErrors.amount}</p>}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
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
        {isParentInvestment && (
          <div className="space-y-2">
            <Label htmlFor="start_date">Date Started Investing</Label>
            <Input
              id="start_date"
              name="start_date"
              type="date"
              defaultValue={investment?.start_date || defaultDate}
              disabled={pending}
            />
            <p className="text-xs text-muted-foreground">When the investment term begins</p>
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
      </div>

      {/* Reminder Settings - only for parent investments */}
      {isParentInvestment && (
        <div className="space-y-4 pt-4 border-t">
          <div className="flex items-center space-x-3">
            <Checkbox
              id="auto_create_reminder"
              checked={autoCreateReminder}
              onCheckedChange={(checked) => {
                const turnOff = checked !== true;
                // Show warning if turning off an existing reminder in edit mode
                if (turnOff && hadExistingReminder) {
                  setShowRemoveWarning(true);
                  return;
                }
                setAutoCreateReminder(checked === true);
              }}
              disabled={pending}
            />
            <Label htmlFor="auto_create_reminder" className="text-sm font-medium cursor-pointer">
              {investment ? "Recurring payout reminder" : "Create recurring payout reminder"}
            </Label>
            <input type="hidden" name="auto_create_reminder" value={autoCreateReminder.toString()} />
          </div>

          {autoCreateReminder && (
            <div className="pl-6 space-y-4">
              <div className="space-y-2">
                <Label htmlFor="reminder_duration_months">Reminder Duration</Label>
                <Select
                  name="reminder_duration_months"
                  value={reminderDuration}
                  onValueChange={setReminderDuration}
                  disabled={pending}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {durationOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-start gap-3 p-3 text-sm bg-emerald/10 border border-emerald/20 rounded-lg">
                <Bell className="size-5 text-emerald shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-emerald">
                    {investment && hadExistingReminder ? "Connected Reminder" : "Reminder Settings"}
                  </p>
                  <p className="text-muted-foreground mt-1">
                    {investment && hadExistingReminder
                      ? "The linked payout reminder will be automatically updated with your changes."
                      : `A monthly recurring reminder will be created for ${reminderDuration} months, starting from your investment start date. You can manage it in the Reminders section.`}
                  </p>
                </div>
              </div>
            </div>
          )}

          {!autoCreateReminder && (
            <input type="hidden" name="reminder_duration_months" value={reminderDuration} />
          )}
        </div>
      )}

      {/* Warning dialog when removing an existing reminder */}
      <Dialog open={showRemoveWarning} onOpenChange={setShowRemoveWarning}>
        <DialogContent showCloseButton={false}>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <TriangleAlert className="size-5 text-destructive" />
              Remove Linked Reminder?
            </DialogTitle>
            <DialogDescription>
              This investment has a connected payout reminder. Turning this off will permanently delete the linked
              reminder and all its scheduled occurrences. This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setShowRemoveWarning(false)}
            >
              Keep Reminder
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={() => {
                setAutoCreateReminder(false);
                setShowRemoveWarning(false);
              }}
            >
              Remove Reminder
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <div className="flex flex-col-reverse sm:flex-row gap-2 sm:justify-end">
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel} disabled={pending}>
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
