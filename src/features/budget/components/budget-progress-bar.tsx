"use client";

import { cn } from "@/lib/utils";

interface BudgetProgressBarProps {
  spent: number;
  allocated: number;
  showPercentage?: boolean;
  size?: "sm" | "md" | "lg";
}

export function BudgetProgressBar({
  spent,
  allocated,
  showPercentage = true,
  size = "md",
}: BudgetProgressBarProps) {
  const percentage = allocated > 0 ? Math.min((spent / allocated) * 100, 100) : 0;
  const overBudget = spent > allocated;
  const actualPercentage = allocated > 0 ? (spent / allocated) * 100 : 0;

  // Color based on percentage: green (0-70%), yellow (71-90%), red (91%+)
  const getColor = () => {
    if (percentage <= 70) return "bg-green-500";
    if (percentage <= 90) return "bg-yellow-500";
    return "bg-red-500";
  };

  const getTextColor = () => {
    if (percentage <= 70) return "text-green-600";
    if (percentage <= 90) return "text-yellow-600";
    return "text-red-600";
  };

  const heightClass = {
    sm: "h-1.5",
    md: "h-2",
    lg: "h-3",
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
          {actualPercentage.toFixed(0)}%{overBudget && " (Over budget!)"}
        </div>
      )}
    </div>
  );
}
