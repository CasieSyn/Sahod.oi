"use client";

import { useActionState, useEffect } from "react";
import { format } from "date-fns";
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
import { addSavingsTransaction } from "../actions/manage-savings-transactions";
import { formatPeso } from "../utils/format";
import type { SavingsCard } from "@/types";

interface SavingsTransactionDialogProps {
  card: SavingsCard;
  type: "deposit" | "withdrawal";
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function SavingsTransactionDialog({
  card,
  type,
  open,
  onOpenChange,
}: SavingsTransactionDialogProps) {
  const [state, formAction, isPending] = useActionState(addSavingsTransaction, null);
  const isDeposit = type === "deposit";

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
            {isDeposit ? "Deposit to" : "Withdraw from"} {card.title}
          </DialogTitle>
          <DialogDescription>
            Currently saved: {formatPeso(card.current_amount)}
          </DialogDescription>
        </DialogHeader>

        <form action={formAction} className="space-y-4">
          <input type="hidden" name="savings_card_id" value={card.id} />
          <input type="hidden" name="type" value={type} />

          <div className="space-y-2">
            <Label htmlFor="savings_amount">Amount</Label>
            <CurrencyInput
              id="savings_amount"
              name="amount"
              placeholder="0.00"
              required
              autoFocus
            />
            {!isDeposit && (
              <p className="text-xs text-muted-foreground">
                Up to {formatPeso(card.current_amount)}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="savings_date">Date</Label>
            <Input
              id="savings_date"
              name="date"
              type="date"
              defaultValue={format(new Date(), "yyyy-MM-dd")}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="savings_note">
              Note <span className="text-muted-foreground">(optional)</span>
            </Label>
            <Input
              id="savings_note"
              name="note"
              placeholder={isDeposit ? "e.g., From December salary" : "e.g., Car repair"}
              maxLength={200}
            />
          </div>

          {state?.error && <p className="text-sm text-destructive">{state.error}</p>}

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? "Saving..." : isDeposit ? "Deposit" : "Withdraw"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
