import { Banknote, Gift, TrendingDown, DollarSign, Calculator } from "lucide-react";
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
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Basic Salary</CardTitle>
          <Banknote className="size-4 text-blue-500" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-blue-600">
            {formatCurrency(stats.basicSalary)}
          </div>
          <p className="text-xs text-muted-foreground">
            Base income
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Additional Pay</CardTitle>
          <Gift className="size-4 text-green-500" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-green-600">
            {formatCurrency(stats.additionalPay)}
          </div>
          <p className="text-xs text-muted-foreground">
            Bonuses & extras
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Entitlements</CardTitle>
          <Calculator className="size-4 text-emerald-500" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-emerald-600">
            {formatCurrency(stats.totalEntitlements)}
          </div>
          <p className="text-xs text-muted-foreground">
            Salary + Additional
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Deductions</CardTitle>
          <TrendingDown className="size-4 text-red-500" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-red-600">
            {formatCurrency(stats.totalDeductions)}
          </div>
          <p className="text-xs text-muted-foreground">
            SSS, PhilHealth, etc.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Net Pay</CardTitle>
          <DollarSign className="size-4 text-primary" />
        </CardHeader>
        <CardContent>
          <div className={`text-2xl font-bold ${stats.netPay >= 0 ? "text-green-600" : "text-red-600"}`}>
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
