"use client";

import { Gift, Calendar } from "lucide-react";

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
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const currentMonth = new Date().getMonth() + 1; // 1-12
  const progress = (currentMonth / 12) * 100;

  return (
    <div className="rounded-md border border-border bg-card shadow-card p-4">
      {/* Header */}
      <div className="flex items-start justify-between mb-2">
        <div>
          <h3 className="text-sm font-semibold text-foreground">13th Month Pay</h3>
          <p className="text-xs text-muted-foreground">YTD estimate</p>
        </div>
        <div className="rounded-lg bg-warning/10 p-2">
          <Gift className="size-4 text-warning" />
        </div>
      </div>

      {/* Amount */}
      <div className="mb-3">
        <div className="flex items-baseline gap-2">
          <span className="text-2xl font-bold text-warning">
            {formatCurrency(thirteenthMonth)}
          </span>
          {taxExempt && (
            <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-success/10 text-success">
              Tax Free
            </span>
          )}
        </div>
        <p className="text-xs text-muted-foreground mt-1">
          Based on {monthsWorked} month{monthsWorked !== 1 ? 's' : ''} ({formatCurrency(totalBasicSalaryYTD)} ÷ 12)
        </p>
      </div>

      {/* Progress */}
      <div className="space-y-1.5 mb-3">
        <div className="flex items-center justify-between text-xs">
          <span className="text-muted-foreground">Year progress</span>
          <span className="font-medium">{currentMonth}/12</span>
        </div>
        <div className="h-2 w-full rounded-full bg-muted/50 overflow-hidden">
          <div
            className="h-full bg-warning transition-all duration-500 rounded-full"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Payment Info */}
      <div className="flex items-center gap-2 text-xs p-2.5 rounded-md bg-warning/5 border border-warning/20">
        <Calendar className="size-3.5 text-warning flex-shrink-0" />
        <span className="text-muted-foreground">
          Due: <span className="font-medium text-foreground">Dec 24, {new Date().getFullYear()}</span>
        </span>
      </div>

      {/* Projection */}
      {projectedThirteenthMonth > thirteenthMonth && (
        <p className="text-xs text-muted-foreground mt-2">
          Projected: {formatCurrency(projectedThirteenthMonth)}
        </p>
      )}

      {/* Tax warning */}
      {!taxExempt && (
        <p className="text-xs text-danger mt-2">
          ⚠️ Exceeds ₱90k limit. Taxable: {formatCurrency(thirteenthMonth - 90000)}
        </p>
      )}
    </div>
  );
}
