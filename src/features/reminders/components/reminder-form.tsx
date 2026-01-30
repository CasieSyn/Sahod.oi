"use client";

import { useActionState, useEffect, useState, useRef } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
import { TrendingUp } from "lucide-react";
import { createReminder, updateReminder } from "../actions/manage-reminders";
import type { Reminder, Investment } from "@/types";
import { format, addMonths } from "date-fns";

type ParentInvestment = Pick<Investment, "id" | "name" | "investment_type" | "amount">;

interface ReminderFormProps {
  reminder?: Reminder;
  investments?: ParentInvestment[];
  onSuccess?: () => void;
  onCancel?: () => void;
}

export function ReminderForm({ reminder, investments = [], onSuccess, onCancel }: ReminderFormProps) {
  const action = reminder
    ? updateReminder.bind(null, reminder.id)
    : createReminder;

  const [state, formAction, pending] = useActionState(action, null);
  const [isRecurring, setIsRecurring] = useState(reminder?.is_recurring || false);
  const [recurrencePattern, setRecurrencePattern] = useState<string>(
    reminder?.recurrence_pattern || "monthly"
  );
  const [investmentId, setInvestmentId] = useState<string>(
    reminder?.investment_id || "none"
  );
  const [reminderType, setReminderType] = useState<string>(
    reminder?.reminder_type || "custom"
  );

  // Track last processed state to prevent duplicate toasts (React Strict Mode runs effects twice)
  const lastProcessedState = useRef<typeof state>(null);

  useEffect(() => {
    // Only process if state changed and hasn't been processed yet
    if (state && state !== lastProcessedState.current) {
      lastProcessedState.current = state;

      if (state.success) {
        toast.success(reminder ? "Reminder updated successfully" : "Reminder created successfully");
        onSuccess?.();
      }
      if (state.error) {
        toast.error(state.error);
      }
    }
  }, [state, onSuccess, reminder]);

  // Format date for datetime-local input (default to current time for new reminders)
  const defaultDate = reminder
    ? format(new Date(reminder.reminder_date), "yyyy-MM-dd'T'HH:mm")
    : format(new Date(), "yyyy-MM-dd'T'HH:mm");

  // Default end date (6 months from now)
  const defaultEndDate = reminder?.recurrence_end_date
    ? format(new Date(reminder.recurrence_end_date), "yyyy-MM-dd")
    : format(addMonths(new Date(), 6), "yyyy-MM-dd");

  // Field errors
  const fieldErrors = state?.fieldErrors || {};

  return (
    <form action={formAction} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="title">Title *</Label>
        <Input
          id="title"
          name="title"
          placeholder="e.g., Pay SSS contribution"
          defaultValue={reminder?.title}
          disabled={pending}
          className={fieldErrors.title ? "border-destructive" : ""}
          aria-invalid={!!fieldErrors.title}
        />
        {fieldErrors.title && (
          <p className="text-sm text-destructive">{fieldErrors.title}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          name="description"
          placeholder="Add any additional details..."
          defaultValue={reminder?.description || ""}
          disabled={pending}
          rows={3}
          className={fieldErrors.description ? "border-destructive" : ""}
        />
        {fieldErrors.description && (
          <p className="text-sm text-destructive">{fieldErrors.description}</p>
        )}
      </div>

      {/* Investment Link */}
      {investments.length > 0 && (
        <div className="space-y-2">
          <Label htmlFor="investment_id">Link to Investment (Optional)</Label>
          <Select
            name="investment_id"
            value={investmentId}
            onValueChange={(value) => {
              setInvestmentId(value);
              // Auto-set type to "investment" when linking
              if (value !== "none") {
                setReminderType("investment");
              }
            }}
            disabled={pending}
          >
            <SelectTrigger>
              <SelectValue placeholder="None" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="none">None</SelectItem>
              {investments.map((inv) => (
                <SelectItem key={inv.id} value={inv.id}>
                  <div className="flex items-center gap-2">
                    <TrendingUp className="size-3" />
                    {inv.name} - ₱{Number(inv.amount).toLocaleString("en-PH")}
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <p className="text-xs text-muted-foreground">Link this reminder to track investment payouts</p>
        </div>
      )}

      <div className="space-y-2">
        <Label htmlFor="reminder_type">Type *</Label>
        <Select
          name="reminder_type"
          value={reminderType}
          onValueChange={setReminderType}
          required
          disabled={pending}
        >
          <SelectTrigger>
            <SelectValue placeholder="Select type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="salary">Salary</SelectItem>
            <SelectItem value="tax">Tax</SelectItem>
            <SelectItem value="contribution">Contribution</SelectItem>
            <SelectItem value="bill">Bill</SelectItem>
            <SelectItem value="investment">Investment</SelectItem>
            <SelectItem value="custom">Custom</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="reminder_date">Date & Time *</Label>
        <Input
          id="reminder_date"
          name="reminder_date"
          type="datetime-local"
          defaultValue={defaultDate}
          disabled={pending}
          className={fieldErrors.reminder_date ? "border-destructive" : ""}
        />
        {fieldErrors.reminder_date && (
          <p className="text-sm text-destructive">{fieldErrors.reminder_date}</p>
        )}
      </div>

      {/* Recurrence Options */}
      <div className="space-y-4 pt-2 border-t">
        <div className="flex items-center space-x-2">
          <Checkbox
            id="is_recurring"
            checked={isRecurring}
            onCheckedChange={(checked) => setIsRecurring(checked === true)}
            disabled={pending}
          />
          <Label htmlFor="is_recurring" className="text-sm font-medium cursor-pointer">
            Repeat this reminder
          </Label>
          <input type="hidden" name="is_recurring" value={isRecurring.toString()} />
        </div>

        {isRecurring && (
          <div className="space-y-4 pl-6">
            <div className="space-y-2">
              <Label htmlFor="recurrence_pattern">Repeat Pattern *</Label>
              <Select
                value={recurrencePattern}
                onValueChange={setRecurrencePattern}
                disabled={pending}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select pattern" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="weekly">Weekly</SelectItem>
                  <SelectItem value="monthly">Monthly</SelectItem>
                  <SelectItem value="yearly">Yearly</SelectItem>
                </SelectContent>
              </Select>
              <input type="hidden" name="recurrence_pattern" value={recurrencePattern} />
            </div>

            <div className="space-y-2">
              <Label htmlFor="recurrence_end_date">Repeat Until (Optional)</Label>
              <Input
                id="recurrence_end_date"
                name="recurrence_end_date"
                type="date"
                defaultValue={defaultEndDate}
                disabled={pending}
              />
              <p className="text-xs text-muted-foreground">
                Leave empty to repeat indefinitely
              </p>
            </div>
          </div>
        )}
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
            ? reminder
              ? "Updating..."
              : "Creating..."
            : reminder
            ? "Update Reminder"
            : "Create Reminder"}
        </Button>
      </div>
    </form>
  );
}
