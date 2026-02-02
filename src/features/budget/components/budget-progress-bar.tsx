"use client";

import { cn } from "@/lib/utils";

interface BudgetProgressBarProps {
  spent: number;
  allocated: number;
  showPercentage?: boolean;
  size?: "sm" | "md" | "lg";
  type?: "needs" | "wants" | "savings";
}

export function BudgetProgressBar({
  spent,
  allocated,
  showPercentage = true,
  size = "md",
  type,
}: BudgetProgressBarProps) {
  const percentage = allocated > 0 ? Math.min((spent / allocated) * 100, 100) : 0;
  const overBudget = spent > allocated;
  const actualPercentage = allocated > 0 ? (spent / allocated) * 100 : 0;
  const isSavings = type === "savings";

  // Color based on percentage and type
  // For Savings: Green is always good (exceeding goal is positive)
  // For Needs/Wants: Red when high (over budget is negative)
  const getColor = () => {
    if (isSavings) {
      // Savings: always green (more savings = better)
      return "bg-success";
    }
    // Needs/Wants: color based on percentage
    if (percentage <= 70) return "bg-emerald";
    if (percentage <= 90) return "bg-chart-4";
    return "bg-destructive";
  };

  const getTextColor = () => {
    if (isSavings) {
      // Savings: always green
      return "text-success";
    }
    // Needs/Wants: color based on percentage
    if (percentage <= 70) return "text-emerald";
    if (percentage <= 90) return "text-chart-4";
    return "text-destructive";
  };

  const heightClass = {
    sm: "h-1.5",
    md: "h-2",
    lg: "h-3",
  };

  // Different message for savings vs spending
  const getOverMessage = () => {
    if (isSavings) {
      return " (Goal exceeded!)";
    }
    return " (Over budget!)";
  };

  return (
    <div className="w-full space-y-1">
      <div className={cn("w-full rounded-full bg-muted overflow-hidden", heightClass[size])}>
        <div
          className={cn("h-full rounded-full transition-all duration-300", getColor())}
          style={{ width: `${percentage}%` }}
        />
      </div>
      {showPercentage && (
        <div className={cn("text-xs font-medium", getTextColor())}>
          {actualPercentage.toFixed(0)}%{overBudget && getOverMessage()}
        </div>
      )}
    </div>
  );
}
