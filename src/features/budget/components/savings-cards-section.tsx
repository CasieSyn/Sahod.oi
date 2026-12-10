"use client";

import { useState } from "react";
import { Plus, PiggyBank } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SavingsCard } from "./savings-card";
import { SavingsCardForm } from "./savings-card-form";
import { SavingsTransactionDialog } from "@/features/savings/components/savings-transaction-dialog";
import type { SavingsCard as SavingsCardType } from "@/types";

interface SavingsCardsSectionProps {
  cards: SavingsCardType[];
}

export function SavingsCardsSection({ cards }: SavingsCardsSectionProps) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingCard, setEditingCard] = useState<SavingsCardType | undefined>();

  const handleEdit = (card: SavingsCardType) => {
    setEditingCard(card);
    setDialogOpen(true);
  };

  const handleDialogClose = (open: boolean) => {
    setDialogOpen(open);
    if (!open) {
      setEditingCard(undefined);
    }
  };

  // Deposit / withdraw dialog. `openCount` goes into the dialog's key so each
  // opening is a fresh form (otherwise the last "success" state would close
  // it again straight away).
  const [transacting, setTransacting] = useState<{
    card: SavingsCardType;
    type: "deposit" | "withdrawal";
    openCount: number;
  } | null>(null);

  const handleTransact = (card: SavingsCardType, type: "deposit" | "withdrawal") => {
    setTransacting((current) => ({
      card,
      type,
      openCount: (current?.openCount ?? 0) + 1,
    }));
  };

  // Calculate totals
  const totalSaved = cards.reduce((sum, card) => sum + card.current_amount, 0);
  const totalTarget = cards.reduce((sum, card) => sum + (card.target_amount || 0), 0);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-PH", {
      style: "currency",
      currency: "PHP",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <div className="space-y-4">
      {/* Section Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="size-10 rounded-lg bg-success/10 flex items-center justify-center">
            <PiggyBank className="size-5 text-success" />
          </div>
          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
              Savings Goals
            </h2>
            <p className="text-xs text-muted-foreground">
              {cards.length} card{cards.length !== 1 ? "s" : ""} • Total: {formatCurrency(totalSaved)}
              {totalTarget > 0 && ` / ${formatCurrency(totalTarget)}`}
            </p>
          </div>
        </div>
        <Button onClick={() => setDialogOpen(true)} size="sm">
          <Plus className="size-4 mr-1.5" />
          Add Card
        </Button>
      </div>

      {/* Cards Grid or Empty State */}
      {cards.length === 0 ? (
        <div className="rounded-md border border-dashed border-border bg-card/50 p-8">
          <div className="text-center">
            <div className="size-12 mx-auto rounded-lg bg-success/10 flex items-center justify-center mb-4">
              <PiggyBank className="size-6 text-success" />
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-1">No savings cards yet</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Create savings cards to track your savings goals
            </p>
            <Button onClick={() => setDialogOpen(true)}>
              <Plus className="size-4 mr-1.5" />
              Add Your First Card
            </Button>
          </div>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {cards.map((card) => (
            <SavingsCard
              key={card.id}
              card={card}
              onEdit={handleEdit}
              onTransact={handleTransact}
            />
          ))}
        </div>
      )}

      {/* Deposit / Withdraw Dialog */}
      {transacting && (
        <SavingsTransactionDialog
          key={`${transacting.card.id}-${transacting.type}-${transacting.openCount}`}
          card={transacting.card}
          type={transacting.type}
          open
          onOpenChange={(open) => {
            if (!open) setTransacting(null);
          }}
        />
      )}

      {/* Add/Edit Dialog */}
      <SavingsCardForm
        key={editingCard?.id || "new"}
        card={editingCard}
        open={dialogOpen}
        onOpenChange={handleDialogClose}
      />
    </div>
  );
}
