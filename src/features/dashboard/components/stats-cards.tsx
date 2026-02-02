"use client";

import { Banknote, Gift, TrendingDown, TrendingUp, Calculator, ArrowUpRight, ArrowDownRight, Minus } from "lucide-react";
import type { DashboardStats } from "@/types";
import { cn } from "@/lib/utils";

interface StatsCardsProps {
  stats: DashboardStats;
}

export function StatsCards({ stats }: StatsCardsProps) {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-PH", {
      style: "currency",
      currency: "PHP",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatTrend = (trend: number | undefined, isDeduction = false) => {
    if (trend === undefined) return null;
    const absValue = Math.abs(trend);
    const formatted = absValue.toFixed(1);

    // For deductions, an increase is bad (red) and decrease is good (green)
    // For income/net pay, an increase is good (green) and decrease is bad (red)
    const isPositiveChange = trend > 0;
    const isGood = isDeduction ? !isPositiveChange : isPositiveChange;

    if (trend > 0) {
      return (
        <div className={cn(
          "flex items-center gap-0.5 text-xs font-medium",
          isGood ? "text-success" : "text-danger"
        )}>
          <ArrowUpRight className="size-3.5" />
          <span>{formatted}%</span>
        </div>
      );
    } else if (trend < 0) {
      return (
        <div className={cn(
          "flex items-center gap-0.5 text-xs font-medium",
          isGood ? "text-success" : "text-danger"
        )}>
          <ArrowDownRight className="size-3.5" />
          <span>{formatted}%</span>
        </div>
      );
    } else {
      return (
        <div className="flex items-center gap-0.5 text-xs font-medium text-muted-foreground">
          <Minus className="size-3.5" />
          <span>0%</span>
        </div>
      );
    }
  };

  const cards = [
    {
      title: "Basic Salary",
      value: stats.basicSalary,
      trend: stats.trends?.basicSalary,
      subtitle: "Base monthly income",
      icon: Banknote,
      iconBg: "bg-primary/10",
      iconColor: "text-primary",
      valueColor: "text-foreground",
      isDeduction: false,
    },
    {
      title: "Additional Pay",
      value: stats.additionalPay,
      trend: stats.trends?.additionalPay,
      subtitle: "Bonuses & allowances",
      icon: Gift,
      iconBg: "bg-info/10",
      iconColor: "text-info",
      valueColor: "text-foreground",
      isDeduction: false,
    },
    {
      title: "Total Entitlements",
      value: stats.totalEntitlements,
      trend: stats.trends?.totalEntitlements,
      subtitle: "Gross earnings",
      icon: Calculator,
      iconBg: "bg-success/10",
      iconColor: "text-success",
      valueColor: "text-foreground",
      isDeduction: false,
    },
    {
      title: "Total Deductions",
      value: stats.totalDeductions,
      trend: stats.trends?.totalDeductions,
      subtitle: "SSS, PhilHealth, Tax",
      icon: TrendingDown,
      iconBg: "bg-danger/10",
      iconColor: "text-danger",
      valueColor: "text-danger",
      isDeduction: true,
    },
    {
      title: "Net Pay",
      value: stats.netPay,
      trend: stats.trends?.netPay,
      subtitle: "Take home amount",
      icon: TrendingUp,
      iconBg: stats.netPay >= 0 ? "bg-primary/10" : "bg-danger/10",
      iconColor: stats.netPay >= 0 ? "text-primary" : "text-danger",
      valueColor: stats.netPay >= 0 ? "text-primary" : "text-danger",
      isDeduction: false,
    },
  ];

  return (
    <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.title}
            className={cn(
              "relative rounded-md border border-border bg-card p-4",
              "shadow-card transition-all duration-200",
              "hover:shadow-md"
            )}
          >
            {/* Header: Icon and Title */}
            <div className="flex items-start justify-between mb-3">
              <div className={cn("rounded-lg p-2", card.iconBg)}>
                <Icon className={cn("size-4", card.iconColor)} />
              </div>
              {formatTrend(card.trend, card.isDeduction)}
            </div>

            {/* Value */}
            <div className={cn("text-2xl font-bold tracking-tight mb-1", card.valueColor)}>
              {formatCurrency(card.value)}
            </div>

            {/* Title and Subtitle */}
            <div>
              <h3 className="text-sm font-medium text-foreground">{card.title}</h3>
              <p className="text-xs text-muted-foreground">{card.subtitle}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
