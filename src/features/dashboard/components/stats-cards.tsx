import { Banknote, Gift, TrendingDown, TrendingUp, Calculator } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
      <Card className="border-l-4 border-l-primary">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Basic Salary</CardTitle>
          <div className="rounded-full bg-primary/10 p-2">
            <Banknote className="size-4 text-primary" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-primary">
            {formatCurrency(stats.basicSalary)}
          </div>
          <p className="text-xs text-muted-foreground">
            Base income
          </p>
        </CardContent>
      </Card>

      <Card className="border-l-4 border-l-emerald">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Additional Pay</CardTitle>
          <div className="rounded-full bg-emerald/10 p-2">
            <Gift className="size-4 text-emerald" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-emerald">
            {formatCurrency(stats.additionalPay)}
          </div>
          <p className="text-xs text-muted-foreground">
            Bonuses & extras
          </p>
        </CardContent>
      </Card>

      <Card className="border-l-4 border-l-emerald">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Entitlements</CardTitle>
          <div className="rounded-full bg-emerald/10 p-2">
            <Calculator className="size-4 text-emerald" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-emerald">
            {formatCurrency(stats.totalEntitlements)}
          </div>
          <p className="text-xs text-muted-foreground">
            Salary + Additional
          </p>
        </CardContent>
      </Card>

      <Card className="border-l-4 border-l-destructive">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Deductions</CardTitle>
          <div className="rounded-full bg-destructive/10 p-2">
            <TrendingDown className="size-4 text-destructive" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-destructive">
            {formatCurrency(stats.totalDeductions)}
          </div>
          <p className="text-xs text-muted-foreground">
            SSS, PhilHealth, etc.
          </p>
        </CardContent>
      </Card>

      <Card className="border-l-4 border-l-primary">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Net Pay</CardTitle>
          <div className={`rounded-full p-2 ${stats.netPay >= 0 ? "bg-emerald/10" : "bg-destructive/10"}`}>
            <TrendingUp className={`size-4 ${stats.netPay >= 0 ? "text-emerald" : "text-destructive"}`} />
          </div>
        </CardHeader>
        <CardContent>
          <div className={`text-2xl font-bold ${stats.netPay >= 0 ? "text-emerald" : "text-destructive"}`}>
            {formatCurrency(stats.netPay)}
          </div>
          <p className="text-xs text-muted-foreground">
            Take home pay
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
