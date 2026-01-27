"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Calendar, TrendingUp, TrendingDown, Edit, Trash2, Bell } from "lucide-react";
import { ModernCard, ModernCardContent } from "@/components/ui/modern-card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { Investment, Reminder } from "@/types";
import { deleteInvestment } from "../actions/manage-investments";
import { format } from "date-fns";

type LinkedReminder = Pick<Reminder, "id" | "title" | "reminder_date" | "status">;

interface InvestmentCardProps {
  investment: Investment;
  linkedReminders?: LinkedReminder[];
  onEdit?: (investment: Investment) => void;
  onViewReminders?: (investment: Investment) => void;
  isParent?: boolean;
}

const investmentTypeColors = {
  stocks: "bg-blue-500/10 text-blue-500 border-blue-500/20",
  crypto: "bg-purple-500/10 text-purple-500 border-purple-500/20",
  real_estate: "bg-emerald/10 text-emerald border-emerald/20",
  bonds: "bg-amber-500/10 text-amber-500 border-amber-500/20",
  mutual_funds: "bg-cyan-500/10 text-cyan-500 border-cyan-500/20",
  business: "bg-pink-500/10 text-pink-500 border-pink-500/20",
  other: "bg-gray-500/10 text-gray-500 border-gray-500/20",
};

const investmentTypeLabels = {
  stocks: "Stocks",
  crypto: "Crypto",
  real_estate: "Real Estate",
  bonds: "Bonds",
  mutual_funds: "Mutual Funds",
  business: "Business",
  other: "Other",
};

const transactionTypeLabels = {
  buy: "Buy",
  sell: "Sell",
  dividend: "Dividend",
  interest: "Interest",
};

export function InvestmentCard({ investment, linkedReminders = [], onEdit, onViewReminders, isParent = false }: InvestmentCardProps) {
  const [loading, setLoading] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  const transactionDate = new Date(investment.transaction_date);
  const amount = Number(investment.amount);
  const currentValue = investment.current_value ? Number(investment.current_value) : amount;
  const returns = currentValue - amount;
  const returnPercentage = amount > 0 ? (returns / amount) * 100 : 0;
  const isPositive = returns >= 0;

  // Count pending reminders
  const pendingReminders = linkedReminders.filter((r) => r.status === "pending");
  const hasReminders = linkedReminders.length > 0;
  const hasAutoReminder = investment.auto_create_reminder;

  const handleDelete = async () => {
    setLoading(true);
    const result = await deleteInvestment(investment.id);
    setLoading(false);
    setShowDeleteDialog(false);

    if (result.error) {
      toast.error(result.error);
    } else {
      toast.success("Investment deleted");
    }
  };

  return (
    <ModernCard>
      <ModernCardContent className="p-4">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 space-y-3">
            {/* Header with Title and Badges */}
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2 flex-wrap">
                <Badge variant="outline" className={investmentTypeColors[investment.investment_type]}>
                  {investmentTypeLabels[investment.investment_type]}
                </Badge>
                <Badge variant="outline">
                  {transactionTypeLabels[investment.transaction_type]}
                </Badge>
                {isParent && (
                  <Badge className="bg-primary/10 text-primary border-primary/20 hover:bg-primary/20">
                    Parent Investment
                  </Badge>
                )}
                {/* Reminder indicator */}
                {(hasReminders || hasAutoReminder) && (
                  <Badge
                    variant="outline"
                    className={`cursor-pointer ${
                      pendingReminders.length > 0
                        ? "bg-amber-500/10 text-amber-500 border-amber-500/20 hover:bg-amber-500/20"
                        : "bg-emerald/10 text-emerald border-emerald/20 hover:bg-emerald/20"
                    }`}
                    onClick={() => onViewReminders?.(investment)}
                  >
                    <Bell className="size-3 mr-1" />
                    {hasReminders
                      ? pendingReminders.length > 0
                        ? `${pendingReminders.length} Pending`
                        : `${linkedReminders.length} Reminder${linkedReminders.length > 1 ? "s" : ""}`
                      : "Auto-Reminder"}
                  </Badge>
                )}
              </div>
              <div className="flex items-center gap-1 text-xs text-muted-foreground shrink-0">
                <Calendar className="size-3" />
                <span>{format(transactionDate, "MMM d, yyyy")}</span>
              </div>
            </div>

            {/* Notes */}
            {investment.notes && (
              <p className="text-sm text-muted-foreground">{investment.notes}</p>
            )}

            {/* Amounts Grid */}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              <div>
                <p className="text-xs text-muted-foreground mb-1">Amount</p>
                <p className="text-lg font-semibold">₱{amount.toLocaleString("en-PH", { minimumFractionDigits: 2 })}</p>
              </div>
              {investment.current_value && (
                <>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Current Value</p>
                    <p className="text-lg font-semibold">
                      ₱{currentValue.toLocaleString("en-PH", { minimumFractionDigits: 2 })}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Returns</p>
                    <div className="flex items-center gap-2">
                      <p className={`text-lg font-semibold ${isPositive ? "text-emerald" : "text-red-500"}`}>
                        {isPositive ? "+" : ""}₱{Math.abs(returns).toLocaleString("en-PH", { minimumFractionDigits: 2 })}
                      </p>
                      {(investment.transaction_type === "buy" || investment.transaction_type === "sell") && (
                        <Badge
                          variant="outline"
                          className={`${
                            isPositive
                              ? "bg-emerald/10 text-emerald border-emerald/20"
                              : "bg-red-500/10 text-red-500 border-red-500/20"
                          }`}
                        >
                          {isPositive ? (
                            <TrendingUp className="size-3 mr-1" />
                          ) : (
                            <TrendingDown className="size-3 mr-1" />
                          )}
                          {isPositive ? "+" : ""}
                          {returnPercentage.toFixed(2)}%
                        </Badge>
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-col gap-1">
            <Button
              size="icon"
              variant="ghost"
              className="size-8"
              onClick={() => onEdit?.(investment)}
              disabled={loading}
              aria-label="Edit investment"
            >
              <Edit className="size-4" />
            </Button>
            <Button
              size="icon"
              variant="ghost"
              className="size-8 text-destructive hover:text-destructive hover:bg-destructive/10"
              onClick={() => setShowDeleteDialog(true)}
              disabled={loading}
              aria-label="Delete investment"
            >
              <Trash2 className="size-4" />
            </Button>
          </div>
        </div>
      </ModernCardContent>

      {/* Delete Confirmation Dialog */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Investment</DialogTitle>
            <DialogDescription>
              Are you sure you want to permanently delete this investment? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowDeleteDialog(false)}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={loading}
            >
              {loading ? "Deleting..." : "Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </ModernCard>
  );
}
