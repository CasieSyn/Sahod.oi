"use client";

import { useState, useTransition } from "react";
import { MoreHorizontal, Pencil, Trash2, Target, ArrowDownToLine, ArrowUpFromLine } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { deleteSavingsCard } from "../actions/manage-savings-cards";
import type { SavingsCard as SavingsCardType } from "@/types";

interface SavingsCardProps {
  card: SavingsCardType;
  onEdit: (card: SavingsCardType) => void;
  /** Opens the deposit / withdraw dialog for this goal */
  onTransact?: (card: SavingsCardType, type: "deposit" | "withdrawal") => void;
}

export function SavingsCard({ card, onEdit, onTransact }: SavingsCardProps) {
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [isPending, startTransition] = useTransition();

  const hasTarget = card.target_amount !== null && card.target_amount > 0;
  const progress = hasTarget
    ? Math.min((card.current_amount / card.target_amount!) * 100, 100)
    : 0;
  const isComplete = hasTarget && card.current_amount >= card.target_amount!;

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-PH", {
      style: "currency",
      currency: "PHP",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const handleDelete = () => {
    startTransition(async () => {
      await deleteSavingsCard(card.id);
      setShowDeleteDialog(false);
    });
  };

  return (
    <>
      <div className="rounded-md border border-border bg-card shadow-card overflow-hidden">
        {/* Color Bar */}
        <div className="h-1.5" style={{ backgroundColor: card.color }} />

        <div className="p-4">
          {/* Header */}
          <div className="flex items-start justify-between mb-3">
            <div className="flex items-center gap-2">
              <div
                className="size-8 rounded-lg flex items-center justify-center"
                style={{ backgroundColor: `${card.color}20` }}
              >
                <Target className="size-4" style={{ color: card.color }} />
              </div>
              <h3 className="font-semibold text-foreground">{card.title}</h3>
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="size-8">
                  <MoreHorizontal className="size-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => onEdit(card)}>
                  <Pencil className="mr-2 size-4" />
                  Edit
                </DropdownMenuItem>
                <DropdownMenuItem
                  className="text-destructive focus:text-destructive"
                  onClick={() => setShowDeleteDialog(true)}
                >
                  <Trash2 className="mr-2 size-4" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          {/* Current Amount */}
          <div className="mb-3">
            <p className="text-2xl font-bold" style={{ color: card.color }}>
              {formatCurrency(card.current_amount)}
            </p>
            {!hasTarget && (
              <p className="text-xs text-muted-foreground mt-0.5">Current savings</p>
            )}
          </div>

          {/* Progress Bar (if target is set) */}
          {hasTarget && (
            <div className="space-y-2">
              <div className="h-2 w-full rounded-full bg-muted/50 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${progress}%`,
                    backgroundColor: isComplete ? "var(--success)" : card.color,
                  }}
                />
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">
                  {progress.toFixed(0)}% {isComplete && "- Complete!"}
                </span>
                <span className="font-medium text-muted-foreground">
                  Target: {formatCurrency(card.target_amount!)}
                </span>
              </div>
            </div>
          )}

          {/* Deposit / Withdraw */}
          {onTransact && (
            <div className="grid grid-cols-2 gap-2 mt-4">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => onTransact(card, "deposit")}
              >
                <ArrowDownToLine className="size-4 mr-1.5" />
                Deposit
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={card.current_amount <= 0}
                onClick={() => onTransact(card, "withdrawal")}
              >
                <ArrowUpFromLine className="size-4 mr-1.5" />
                Withdraw
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Delete Confirmation Dialog */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Savings Card</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete &quot;{card.title}&quot;? Its deposit and withdrawal
              history is deleted with it. This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDeleteDialog(false)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={isPending}
            >
              {isPending ? "Deleting..." : "Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
