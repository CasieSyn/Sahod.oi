"use client";

import type { DashboardStats } from "@/types";
import { cn } from "@/lib/utils";

interface SavingsRateCardProps {
  stats: DashboardStats;
}

export function SavingsRateCard({ stats }: SavingsRateCardProps) {
  // Calculate savings rate (Net Pay / Total Entitlements * 100)
  const savingsRate = stats.totalEntitlements > 0
    ? (stats.netPay / stats.totalEntitlements) * 100
    : 0;

  const savingsAmount = stats.netPay;
  const deductionsRate = stats.totalEntitlements > 0
    ? (stats.totalDeductions / stats.totalEntitlements) * 100
    : 0;

  // Determine health status
  const getHealthStatus = (rate: number) => {
    if (rate >= 70) return { color: "text-success", stroke: "stroke-success", label: "Excellent", bg: "bg-success/10" };
    if (rate >= 50) return { color: "text-primary", stroke: "stroke-primary", label: "Good", bg: "bg-primary/10" };
    if (rate >= 30) return { color: "text-warning", stroke: "stroke-warning", label: "Fair", bg: "bg-warning/10" };
    return { color: "text-danger", stroke: "stroke-danger", label: "Low", bg: "bg-danger/10" };
  };

  const health = getHealthStatus(savingsRate);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-PH", {
      style: "currency",
      currency: "PHP",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  // SVG circle parameters
  const size = 100;
  const strokeWidth = 7;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = Math.min(Math.max(savingsRate, 0), 100);
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  return (
    <div className="rounded-md border border-border bg-card shadow-card p-4">
      {/* Header */}
      <div className="mb-3">
        <h3 className="text-sm font-semibold text-foreground">Savings Rate</h3>
        <p className="text-xs text-muted-foreground">Percentage retained after deductions</p>
      </div>

      {/* Circular Progress */}
      <div className="flex items-center justify-center mb-3">
        <div className="relative">
          <svg width={size} height={size} className="-rotate-90">
            {/* Background circle */}
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke="currentColor"
              strokeWidth={strokeWidth}
              className="text-muted/50"
            />
            {/* Progress circle */}
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              strokeWidth={strokeWidth}
              strokeLinecap="round"
              className={cn("transition-all duration-500", health.stroke)}
              style={{
                strokeDasharray: circumference,
                strokeDashoffset: strokeDashoffset,
              }}
            />
          </svg>
          {/* Center content */}
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className={cn("text-2xl font-bold", health.color)}>
              {savingsRate.toFixed(0)}%
            </span>
            <span className={cn("text-xs font-medium px-2 py-0.5 rounded-full mt-1", health.bg, health.color)}>
              {health.label}
            </span>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Net Pay</span>
          <span className={cn("font-semibold", health.color)}>{formatCurrency(savingsAmount)}</span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Deductions</span>
          <span className="font-semibold text-danger">{deductionsRate.toFixed(1)}%</span>
        </div>
      </div>

      {/* Progress bar for deductions */}
      <div className="mt-3 pt-3 border-t border-border">
        <div className="flex items-center justify-between text-xs mb-1.5">
          <span className="text-muted-foreground">Retained</span>
          <span className="text-muted-foreground">Deducted</span>
        </div>
        <div className="h-2 w-full rounded-full bg-muted/50 overflow-hidden flex">
          <div
            className={cn("h-full transition-all duration-500", health.color === "text-success" ? "bg-success" : health.color === "text-primary" ? "bg-primary" : health.color === "text-warning" ? "bg-warning" : "bg-danger")}
            style={{ width: `${progress}%` }}
          />
          <div
            className="h-full bg-danger/80"
            style={{ width: `${deductionsRate}%` }}
          />
        </div>
      </div>
    </div>
  );
}
