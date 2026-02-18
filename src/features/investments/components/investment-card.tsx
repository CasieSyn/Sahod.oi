"use client";

import { Calendar, TrendingUp, TrendingDown, Bell } from "lucide-react";
import { ModernCard, ModernCardContent } from "@/components/ui/modern-card";
import { Badge } from "@/components/ui/badge";
import type { Investment, Reminder, Category } from "@/types";
import { format } from "date-fns";
import { InvestmentActionsDropdown } from "./investment-actions-dropdown";

type LinkedReminder = Pick<Reminder, "id" | "title" | "reminder_date" | "status">;

interface InvestmentCardProps {
  investment: Investment;
  linkedReminders?: LinkedReminder[];
  categories?: Category[];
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
  profit_share_12m: "bg-orange-500/10 text-orange-500 border-orange-500/20",
  profit_share_16m: "bg-teal-500/10 text-teal-500 border-teal-500/20",
  other: "bg-gray-500/10 text-gray-500 border-gray-500/20",
};

const investmentTypeLabels = {
  stocks: "Stocks",
  crypto: "Crypto",
  real_estate: "Real Estate",
  bonds: "Bonds",
  mutual_funds: "Mutual Funds",
  business: "Business",
  profit_share_12m: "Profit-Share (12m)",
  profit_share_16m: "Profit-Share (16m)",
  other: "Other",
};

const transactionTypeLabels = {
  buy: "Buy",
  sell: "Sell",
  dividend: "Dividend",
  interest: "Interest",
};

export function InvestmentCard({ investment, linkedReminders = [], categories = [], onEdit, onViewReminders, isParent = false }: InvestmentCardProps) {
  const transactionDate = new Date(investment.transaction_date);
  const amount = Number(investment.amount);

  // Calculate total payouts from children (dividend + interest)
  const totalPayouts = investment.children?.reduce((sum, child) => {
    if (child.transaction_type === "dividend" || child.transaction_type === "interest") {
      return sum + Number(child.amount);
    }
    return sum;
  }, 0) || 0;

  const hasChildren = investment.children && investment.children.length > 0;
  const currentValue = hasChildren ? totalPayouts : (investment.current_value ? Number(investment.current_value) : amount);
  const returns = hasChildren ? (totalPayouts - amount) : (currentValue - amount);
  const returnPercentage = amount > 0 ? (returns / amount) * 100 : 0;
  const isPositive = returns >= 0;

  // Count pending reminders
  const pendingReminders = linkedReminders.filter((r) => r.status === "pending");
  const hasReminders = linkedReminders.length > 0;
  const hasAutoReminder = investment.auto_create_reminder;

  return (
    <ModernCard>
      <ModernCardContent className="p-3 sm:p-4">
        <div className="flex items-start justify-between gap-2 sm:gap-4">
          <div className="flex-1 min-w-0 space-y-2 sm:space-y-3">
            {/* Header with Title and Badges */}
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 sm:gap-3">
              <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
                <Badge variant="outline" className={`text-xs ${investmentTypeColors[investment.investment_type]}`}>
                  {investmentTypeLabels[investment.investment_type]}
                </Badge>
                <Badge variant="outline" className="text-xs">
                  {transactionTypeLabels[investment.transaction_type]}
                </Badge>
                {isParent && (
                  <Badge className="text-xs bg-primary/10 text-primary border-primary/20 hover:bg-primary/20">
                    Parent
                  </Badge>
                )}
                {/* Reminder indicator */}
                {(hasReminders || hasAutoReminder) && (
                  <Badge
                    variant="outline"
                    className={`text-xs cursor-pointer ${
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
                        : `${linkedReminders.length}`
                      : "Auto"}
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
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4">
              <div>
                <p className="text-xs text-muted-foreground mb-0.5 sm:mb-1">Amount</p>
                <p className="text-base sm:text-lg font-semibold truncate">₱{amount.toLocaleString("en-PH", { minimumFractionDigits: 0 })}</p>
              </div>
              {(investment.current_value || hasChildren) && (
                <>
                  <div>
                    <p className="text-xs text-muted-foreground mb-0.5 sm:mb-1">
                      {hasChildren ? "Total Payouts" : "Current Value"}
                    </p>
                    <p className="text-base sm:text-lg font-semibold truncate">
                      ₱{(hasChildren ? totalPayouts : currentValue).toLocaleString("en-PH", { minimumFractionDigits: 0 })}
                    </p>
                  </div>
                  <div className="col-span-2 md:col-span-1">
                    <p className="text-xs text-muted-foreground mb-0.5 sm:mb-1">Returns</p>
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className={`text-base sm:text-lg font-semibold ${isPositive ? "text-emerald" : "text-red-500"}`}>
                        {isPositive ? "+" : ""}₱{Math.abs(returns).toLocaleString("en-PH", { minimumFractionDigits: 0 })}
                      </p>
                      {(investment.transaction_type === "buy" || investment.transaction_type === "sell") && (
                        <Badge
                          variant="outline"
                          className={`text-xs ${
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
          <InvestmentActionsDropdown
            investment={investment}
            categories={categories}
            isParent={isParent}
            onEdit={(inv) => onEdit?.(inv)}
          />
        </div>
      </ModernCardContent>
    </ModernCard>
  );
}
