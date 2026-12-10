"use client";

import { useActionState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CurrencyInput } from "@/components/ui/currency-input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { createSavingsCard, updateSavingsCard } from "../actions/manage-savings-cards";
import type { SavingsCard } from "@/types";

const COLOR_PRESETS = [
  "#10b981", // Emerald (default)
  "#3b82f6", // Blue
  "#8b5cf6", // Purple
  "#ec4899", // Pink
  "#f97316", // Orange
  "#eab308", // Yellow
  "#14b8a6", // Teal
  "#6366f1", // Indigo
  "#ef4444", // Red
  "#84cc16", // Lime
];

interface SavingsCardFormProps {
  card?: SavingsCard;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function SavingsCardForm({ card, open, onOpenChange }: SavingsCardFormProps) {
  const isEditing = !!card;
  const action = isEditing ? updateSavingsCard : createSavingsCard;
  const [state, formAction, isPending] = useActionState(action, null);

  useEffect(() => {
    if (state?.success) {
      onOpenChange(false);
    }
  }, [state, onOpenChange]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>
            {isEditing ? "Edit Savings Card" : "Add Savings Card"}
          </DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Update your savings card details."
              : "Create a new savings card to track your savings goals."}
          </DialogDescription>
        </DialogHeader>

        <form action={formAction} className="space-y-4">
          {isEditing && <input type="hidden" name="card_id" value={card.id} />}

          {/* Title */}
          <div className="space-y-2">
            <Label htmlFor="title">Title</Label>
            <Input
              id="title"
              name="title"
              placeholder="e.g., Emergency Fund"
              defaultValue={card?.title || ""}
              maxLength={50}
              required
            />
          </div>

          {/* Starting amount: only when creating. After that the balance
              changes through deposits and withdrawals, so it always matches
              the history. */}
          {isEditing ? (
            <input type="hidden" name="current_amount" value={card.current_amount} />
          ) : (
            <div className="space-y-2">
              <Label htmlFor="current_amount">Starting Amount</Label>
              <CurrencyInput
                id="current_amount"
                name="current_amount"
                placeholder="0.00"
                defaultValue={0}
                required
              />
              <p className="text-xs text-muted-foreground">
                What you have already saved. It is recorded as an opening balance.
              </p>
            </div>
          )}

          {/* Target Amount (Optional) */}
          <div className="space-y-2">
            <Label htmlFor="target_amount">
              Target Amount <span className="text-muted-foreground">(optional)</span>
            </Label>
            <CurrencyInput
              id="target_amount"
              name="target_amount"
              placeholder="Leave empty for no target"
              defaultValue={card?.target_amount || ""}
            />
            <p className="text-xs text-muted-foreground">
              Set a target to track your progress toward your goal.
            </p>
          </div>

          {/* Color Picker */}
          <div className="space-y-2">
            <Label>Color</Label>
            <div className="flex flex-wrap gap-2">
              {COLOR_PRESETS.map((color) => (
                <label key={color} className="cursor-pointer">
                  <input
                    type="radio"
                    name="color"
                    value={color}
                    defaultChecked={card?.color === color || (!card && color === "#10b981")}
                    className="sr-only peer"
                  />
                  <div
                    className="size-8 rounded-full border-2 border-transparent peer-checked:border-foreground peer-checked:ring-2 peer-checked:ring-offset-2 peer-checked:ring-offset-background transition-all"
                    style={{ backgroundColor: color }}
                  />
                </label>
              ))}
            </div>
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
              {isPending ? "Saving..." : isEditing ? "Save Changes" : "Add Card"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
