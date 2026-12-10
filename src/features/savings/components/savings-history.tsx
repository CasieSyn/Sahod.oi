"use client";

import { useState, useTransition } from "react";
import { format, parseISO } from "date-fns";
import { ArrowDownToLine, ArrowUpFromLine, History, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { deleteSavingsTransaction } from "../actions/manage-savings-transactions";
import { formatPeso } from "../utils/format";
import type { SavingsCard, SavingsTransaction } from "@/types";

interface SavingsHistoryProps {
  cards: SavingsCard[];
  transactions: SavingsTransaction[];
}

export function SavingsHistory({ cards, transactions }: SavingsHistoryProps) {
  const [cardFilter, setCardFilter] = useState("all");
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  const cardById = new Map(cards.map((card) => [card.id, card]));

  const visible =
    cardFilter === "all"
      ? transactions
      : transactions.filter((t) => t.savings_card_id === cardFilter);

  const handleDelete = (transaction: SavingsTransaction) => {
    setDeletingId(transaction.id);
    startTransition(async () => {
      const result = await deleteSavingsTransaction(transaction.id);
      setDeletingId(null);

      if ("error" in result) {
        toast.error(result.error);
        return;
      }
      toast.success("Entry deleted");
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="size-10 rounded-lg bg-primary/10 flex items-center justify-center">
            <History className="size-5 text-primary" />
          </div>
          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
              History
            </h2>
            <p className="text-xs text-muted-foreground">
              {visible.length} entr{visible.length === 1 ? "y" : "ies"}
            </p>
          </div>
        </div>

        {cards.length > 1 && (
          <div className="sm:w-56">
            <Select value={cardFilter} onValueChange={setCardFilter}>
              <SelectTrigger className="h-9" aria-label="Filter by goal">
                <SelectValue placeholder="All goals" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All goals</SelectItem>
                {cards.map((card) => (
                  <SelectItem key={card.id} value={card.id}>
                    {card.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}
      </div>

      {visible.length === 0 ? (
        <div className="rounded-md border border-dashed border-border bg-card/50 p-6 text-center">
          <p className="text-sm text-muted-foreground">
            No deposits or withdrawals yet. Use Deposit on a goal to add one.
          </p>
        </div>
      ) : (
        <ul className="rounded-md border border-border bg-card shadow-card divide-y divide-border">
          {visible.map((transaction) => {
            const card = cardById.get(transaction.savings_card_id);
            const isDeposit = transaction.type === "deposit";

            return (
              <li key={transaction.id} className="flex items-center gap-3 p-3 sm:p-4">
                <div
                  className={
                    isDeposit
                      ? "size-9 shrink-0 rounded-lg bg-success/10 text-success flex items-center justify-center"
                      : "size-9 shrink-0 rounded-lg bg-destructive/10 text-destructive flex items-center justify-center"
                  }
                >
                  {isDeposit ? (
                    <ArrowDownToLine className="size-4" />
                  ) : (
                    <ArrowUpFromLine className="size-4" />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-foreground truncate">
                    {transaction.note || (isDeposit ? "Deposit" : "Withdrawal")}
                  </p>
                  <p className="text-xs text-muted-foreground truncate">
                    {card?.title ?? "Deleted goal"} •{" "}
                    {format(parseISO(transaction.date), "MMM d, yyyy")}
                  </p>
                </div>

                <p
                  className={
                    isDeposit
                      ? "text-sm font-semibold text-success whitespace-nowrap"
                      : "text-sm font-semibold text-destructive whitespace-nowrap"
                  }
                >
                  {isDeposit ? "+" : "-"}
                  {formatPeso(transaction.amount)}
                </p>

                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="size-8 shrink-0 text-muted-foreground hover:text-destructive"
                  aria-label="Delete entry"
                  disabled={deletingId === transaction.id}
                  onClick={() => handleDelete(transaction)}
                >
                  <Trash2 className="size-4" />
                </Button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
