"use client";

import { Gift, Calendar, TrendingUp } from "lucide-react";
import { ModernCard, ModernCardContent, ModernCardDescription, ModernCardHeader, ModernCardTitle } from "@/components/ui/modern-card";

interface ThirteenthMonthCardProps {
  totalBasicSalaryYTD: number;
  monthsWorked: number;
}

export function ThirteenthMonthCard({ totalBasicSalaryYTD, monthsWorked }: ThirteenthMonthCardProps) {
  // 13th month = Total Basic Salary / 12
  const thirteenthMonth = totalBasicSalaryYTD / 12;
  const taxExempt = thirteenthMonth <= 90000;

  // Calculate monthly average
  const monthlyAverage = monthsWorked > 0 ? totalBasicSalaryYTD / monthsWorked : 0;

  // Projected full year if needed
  const projectedYearTotal = monthlyAverage * 12;
  const projectedThirteenthMonth = projectedYearTotal / 12;

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-PH", {
      style: "currency",
      currency: "PHP",
    }).format(amount);
  };

  const currentMonth = new Date().getMonth() + 1; // 1-12
  const monthsRemaining = 12 - currentMonth;

  return (
    <ModernCard className="border-l-4 border-l-amber-500">
      <ModernCardHeader>
        <div className="flex items-start justify-between">
          <div>
            <ModernCardTitle>13th Month Pay</ModernCardTitle>
            <ModernCardDescription>Estimated based on YTD basic salary</ModernCardDescription>
          </div>
          <div className="rounded-lg bg-amber-500/10 p-2">
            <Gift className="size-4 text-amber-500" />
          </div>
        </div>
      </ModernCardHeader>
      <ModernCardContent className="space-y-4">
        {/* Current 13th Month */}
        <div>
          <div className="flex items-baseline gap-2 mb-1">
            <div className="text-3xl font-bold text-amber-500">
              {formatCurrency(thirteenthMonth)}
            </div>
            {taxExempt && (
              <div className="flex items-center gap-1 px-2 py-1 rounded-full bg-emerald/10">
                <span className="text-xs font-medium text-emerald">Tax Exempt</span>
              </div>
            )}
          </div>
          <p className="text-xs text-muted-foreground">
            Based on {monthsWorked} {monthsWorked === 1 ? 'month' : 'months'} worked ({formatCurrency(totalBasicSalaryYTD)} ÷ 12)
          </p>
        </div>

        {/* Progress */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-muted-foreground">Year Progress</span>
            <span className="font-medium">{currentMonth}/12 months</span>
          </div>
          <div className="relative h-2 w-full overflow-hidden rounded-full bg-muted">
            <div
              className="h-full bg-amber-500 transition-all duration-500"
              style={{ width: `${(currentMonth / 12) * 100}%` }}
            />
          </div>
        </div>

        {/* Payment Info */}
        <div className="rounded-lg bg-amber-500/5 border border-amber-500/20 p-3 space-y-2">
          <div className="flex items-center gap-2 text-sm">
            <Calendar className="size-4 text-amber-500" />
            <span className="font-medium">Payment Due: December 24, {new Date().getFullYear()}</span>
          </div>
          {monthsRemaining > 0 && (
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <TrendingUp className="size-3" />
              <span>
                Projected: {formatCurrency(projectedThirteenthMonth)}
                {projectedThirteenthMonth > thirteenthMonth &&
                  ` (+${formatCurrency(projectedThirteenthMonth - thirteenthMonth)})`
                }
              </span>
            </div>
          )}
        </div>

        {/* Tax Info */}
        {!taxExempt && (
          <div className="text-xs text-muted-foreground bg-muted/50 rounded-lg p-3">
            ⚠️ Amount exceeds ₱90,000 tax-exempt limit. Excess: {formatCurrency(thirteenthMonth - 90000)} will be taxable.
          </div>
        )}
      </ModernCardContent>
    </ModernCard>
  );
}
