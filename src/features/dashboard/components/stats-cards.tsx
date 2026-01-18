import { Banknote, Gift, TrendingDown, TrendingUp, Calculator, ArrowUp, ArrowDown, Minus } from "lucide-react";
import { ModernCard, ModernCardContent, ModernCardHeader, ModernCardTitle } from "@/components/ui/modern-card";
import type { DashboardStats } from "@/types";

interface StatsCardsProps {
  stats: DashboardStats;
}

export function StatsCards({ stats }: StatsCardsProps) {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-PH", {
      style: "currency",
      currency: "PHP",
    }).format(amount);
  };

  const formatTrend = (trend: number | undefined) => {
    if (trend === undefined) return null;
    const absValue = Math.abs(trend);
    const formatted = absValue.toFixed(1);

    if (trend > 0) {
      return (
        <div className="flex items-center gap-1 text-xs text-emerald">
          <ArrowUp className="size-3" />
          <span>{formatted}%</span>
        </div>
      );
    } else if (trend < 0) {
      return (
        <div className="flex items-center gap-1 text-xs text-red-500">
          <ArrowDown className="size-3" />
          <span>{formatted}%</span>
        </div>
      );
    } else {
      return (
        <div className="flex items-center gap-1 text-xs text-muted-foreground">
          <Minus className="size-3" />
          <span>0%</span>
        </div>
      );
    }
  };

  return (
    <div className="grid gap-3 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
      <ModernCard className="border-l-4 border-l-primary hover:scale-[1.02] active:scale-[0.98] transition-transform">
        <ModernCardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <ModernCardTitle className="text-sm font-medium">Basic Salary</ModernCardTitle>
          <div className="rounded-lg bg-primary/10 p-2">
            <Banknote className="size-4 text-primary" />
          </div>
        </ModernCardHeader>
        <ModernCardContent>
          <div className="text-2xl font-bold text-primary">
            {formatCurrency(stats.basicSalary)}
          </div>
          <div className="flex items-center justify-between mt-1">
            <p className="text-xs text-muted-foreground">
              Base income
            </p>
            {formatTrend(stats.trends?.basicSalary)}
          </div>
        </ModernCardContent>
      </ModernCard>

      <ModernCard className="border-l-4 border-l-emerald hover:scale-[1.02] active:scale-[0.98] transition-transform">
        <ModernCardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <ModernCardTitle className="text-sm font-medium">Additional Pay</ModernCardTitle>
          <div className="rounded-lg bg-emerald/10 p-2">
            <Gift className="size-4 text-emerald" />
          </div>
        </ModernCardHeader>
        <ModernCardContent>
          <div className="text-2xl font-bold text-emerald">
            {formatCurrency(stats.additionalPay)}
          </div>
          <div className="flex items-center justify-between mt-1">
            <p className="text-xs text-muted-foreground">
              Bonuses & extras
            </p>
            {formatTrend(stats.trends?.additionalPay)}
          </div>
        </ModernCardContent>
      </ModernCard>

      <ModernCard className="border-l-4 border-l-emerald hover:scale-[1.02] active:scale-[0.98] transition-transform">
        <ModernCardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <ModernCardTitle className="text-sm font-medium">Total Entitlements</ModernCardTitle>
          <div className="rounded-lg bg-emerald/10 p-2">
            <Calculator className="size-4 text-emerald" />
          </div>
        </ModernCardHeader>
        <ModernCardContent>
          <div className="text-2xl font-bold text-emerald">
            {formatCurrency(stats.totalEntitlements)}
          </div>
          <div className="flex items-center justify-between mt-1">
            <p className="text-xs text-muted-foreground">
              Salary + Additional
            </p>
            {formatTrend(stats.trends?.totalEntitlements)}
          </div>
        </ModernCardContent>
      </ModernCard>

      <ModernCard className="border-l-4 border-l-destructive hover:scale-[1.02] active:scale-[0.98] transition-transform">
        <ModernCardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <ModernCardTitle className="text-sm font-medium">Total Deductions</ModernCardTitle>
          <div className="rounded-lg bg-destructive/10 p-2">
            <TrendingDown className="size-4 text-destructive" />
          </div>
        </ModernCardHeader>
        <ModernCardContent>
          <div className="text-2xl font-bold text-destructive">
            {formatCurrency(stats.totalDeductions)}
          </div>
          <div className="flex items-center justify-between mt-1">
            <p className="text-xs text-muted-foreground">
              SSS, PhilHealth, etc.
            </p>
            {formatTrend(stats.trends?.totalDeductions)}
          </div>
        </ModernCardContent>
      </ModernCard>

      <ModernCard className="border-l-4 border-l-primary hover:scale-[1.02] active:scale-[0.98] transition-transform">
        <ModernCardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <ModernCardTitle className="text-sm font-medium">Net Pay</ModernCardTitle>
          <div className={`rounded-lg p-2 ${stats.netPay >= 0 ? "bg-emerald/10" : "bg-destructive/10"}`}>
            <TrendingUp className={`size-4 ${stats.netPay >= 0 ? "text-emerald" : "text-destructive"}`} />
          </div>
        </ModernCardHeader>
        <ModernCardContent>
          <div className={`text-2xl font-bold ${stats.netPay >= 0 ? "text-emerald" : "text-destructive"}`}>
            {formatCurrency(stats.netPay)}
          </div>
          <div className="flex items-center justify-between mt-1">
            <p className="text-xs text-muted-foreground">
              Take home pay
            </p>
            {formatTrend(stats.trends?.netPay)}
          </div>
        </ModernCardContent>
      </ModernCard>
    </div>
  );
}
