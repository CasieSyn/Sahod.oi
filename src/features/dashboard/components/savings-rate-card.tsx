"use client";

import { TrendingUp, Wallet } from "lucide-react";
import { ModernCard, ModernCardContent, ModernCardDescription, ModernCardHeader, ModernCardTitle } from "@/components/ui/modern-card";
import type { DashboardStats } from "@/types";

interface SavingsRateCardProps {
  stats: DashboardStats;
}

export function SavingsRateCard({ stats }: SavingsRateCardProps) {
  // Calculate savings rate (Net Pay / Total Entitlements * 100)
  const savingsRate = stats.totalEntitlements > 0
    ? ((stats.netPay / stats.totalEntitlements) * 100).toFixed(1)
    : "0.0";

  const savingsAmount = stats.netPay;

  // Determine health status
  const getHealthStatus = (rate: number) => {
    if (rate >= 70) return { color: "text-emerald", bg: "bg-emerald/10", label: "Excellent", ring: "ring-emerald/20" };
    if (rate >= 50) return { color: "text-emerald", bg: "bg-emerald/10", label: "Good", ring: "ring-emerald/20" };
    if (rate >= 30) return { color: "text-amber-500", bg: "bg-amber-500/10", label: "Fair", ring: "ring-amber-500/20" };
    return { color: "text-destructive", bg: "bg-destructive/10", label: "Low", ring: "ring-destructive/20" };
  };

  const health = getHealthStatus(parseFloat(savingsRate));

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-PH", {
      style: "currency",
      currency: "PHP",
    }).format(amount);
  };

  return (
    <ModernCard className="border-l-4 border-l-emerald">
      <ModernCardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <div>
          <ModernCardTitle>Savings Rate</ModernCardTitle>
          <ModernCardDescription>Percentage of income retained after deductions</ModernCardDescription>
        </div>
        <div className="rounded-lg bg-emerald/10 p-2">
          <Wallet className="size-4 text-emerald" />
        </div>
      </ModernCardHeader>
      <ModernCardContent>
        <div className="space-y-4">
          {/* Big percentage display */}
          <div className="flex items-baseline gap-2">
            <div className={`text-4xl font-bold ${health.color}`}>
              {savingsRate}%
            </div>
            <div className={`flex items-center gap-1 px-2 py-1 rounded-full ${health.bg}`}>
              <span className={`text-xs font-medium ${health.color}`}>{health.label}</span>
            </div>
          </div>

          {/* Progress bar */}
          <div className="space-y-2">
            <div className="relative h-3 w-full overflow-hidden rounded-full bg-muted">
              <div
                className={`h-full ${health.bg} ${health.color} transition-all duration-500`}
                style={{ width: `${Math.min(parseFloat(savingsRate), 100)}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Deductions: {((stats.totalDeductions / stats.totalEntitlements) * 100).toFixed(1)}%</span>
              <span className="font-medium text-foreground">{formatCurrency(savingsAmount)}</span>
            </div>
          </div>

          {/* Insight */}
          <div className={`flex items-start gap-2 rounded-lg p-3 ${health.bg}`}>
            <TrendingUp className={`size-4 mt-0.5 ${health.color}`} />
            <p className="text-sm text-muted-foreground">
              {parseFloat(savingsRate) >= 70 && "Outstanding! You're retaining most of your income."}
              {parseFloat(savingsRate) >= 50 && parseFloat(savingsRate) < 70 && "Good job! Your deductions are well-managed."}
              {parseFloat(savingsRate) >= 30 && parseFloat(savingsRate) < 50 && "Consider reviewing your deductions for optimization."}
              {parseFloat(savingsRate) < 30 && "High deductions detected. Review optional deductions."}
            </p>
          </div>
        </div>
      </ModernCardContent>
    </ModernCard>
  );
}
