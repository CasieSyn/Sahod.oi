"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  XAxis,
  YAxis,
} from "recharts";
import {
  ModernCard,
  ModernCardContent,
  ModernCardDescription,
  ModernCardHeader,
  ModernCardTitle,
} from "@/components/ui/modern-card";
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
} from "@/components/ui/chart";
import type { Investment } from "@/types";
import { format, parseISO } from "date-fns";

const chartConfig = {
  capital: {
    label: "Capital Invested",
    color: "hsl(265 50% 25%)",
  },
  totalValue: {
    label: "Total Value",
    color: "hsl(155 70% 50%)",
  },
} satisfies ChartConfig;

interface InvestmentGrowthChartProps {
  investments: Investment[];
}

export function InvestmentGrowthChart({ investments }: InvestmentGrowthChartProps) {
  // Create timeline of all investment transactions
  const transactions: Array<{
    date: Date;
    type: "capital" | "return";
    amount: number;
    name: string;
  }> = [];

  investments.forEach((inv) => {
    // Add capital investment
    transactions.push({
      date: parseISO(inv.transaction_date),
      type: "capital",
      amount: Number(inv.amount),
      name: inv.name,
    });

    // Add all child returns
    inv.children?.forEach((child) => {
      transactions.push({
        date: parseISO(child.transaction_date),
        type: "return",
        amount: Number(child.amount),
        name: inv.name,
      });
    });
  });

  // Sort by date
  transactions.sort((a, b) => a.date.getTime() - b.date.getTime());

  // Build cumulative data
  let cumulativeCapital = 0;
  let cumulativeReturns = 0;

  const chartData = transactions.map((tx) => {
    if (tx.type === "capital") {
      cumulativeCapital += tx.amount;
    } else {
      cumulativeReturns += tx.amount;
    }

    const totalValue = cumulativeReturns;
    const isProfitable = totalValue > cumulativeCapital;

    return {
      date: format(tx.date, "MMM yyyy"),
      fullDate: format(tx.date, "MMM d, yyyy"),
      capital: cumulativeCapital,
      totalValue: totalValue,
      netProfit: totalValue - cumulativeCapital,
      isProfitable,
    };
  });

  // Calculate latest values for summary
  const latestData = chartData[chartData.length - 1];
  const latestCapital = latestData?.capital || 0;
  const latestReturns = latestData?.totalValue || 0;

  // If no data, show empty state
  if (chartData.length === 0) {
    return (
      <ModernCard>
        <ModernCardHeader>
          <ModernCardTitle>Portfolio Growth</ModernCardTitle>
          <ModernCardDescription>
            Track your investment growth over time
          </ModernCardDescription>
        </ModernCardHeader>
        <ModernCardContent>
          <div className="h-[250px] flex items-center justify-center text-sm text-muted-foreground">
            No investment data available
          </div>
        </ModernCardContent>
      </ModernCard>
    );
  }

  return (
    <ModernCard>
      <ModernCardHeader className="pb-2">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <ModernCardTitle>Portfolio Growth</ModernCardTitle>
            <ModernCardDescription>
              Capital vs returns over time
            </ModernCardDescription>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-0.5 bg-[hsl(265_50%_45%)]" />
              <span className="text-xs text-muted-foreground">Capital</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-0.5 bg-success" />
              <span className="text-xs text-muted-foreground">Returns</span>
            </div>
          </div>
        </div>
      </ModernCardHeader>
      {/* Summary Stats */}
      <div className="grid grid-cols-2 gap-2 sm:gap-4 px-2 sm:px-4 py-2 border-t border-b border-border bg-muted/30">
        <div>
          <p className="text-xs text-muted-foreground">Total Capital</p>
          <p className="text-sm sm:text-lg font-semibold truncate">₱{latestCapital.toLocaleString('en-PH', { minimumFractionDigits: 0 })}</p>
        </div>
        <div>
          <p className="text-xs text-muted-foreground">Total Returns</p>
          <p className="text-sm sm:text-lg font-semibold text-success truncate">₱{latestReturns.toLocaleString('en-PH', { minimumFractionDigits: 0 })}</p>
        </div>
      </div>
      <ModernCardContent className="pt-4 px-1 sm:px-4">
        <ChartContainer config={chartConfig} className="h-[160px] sm:h-[200px] w-full">
          <AreaChart data={chartData} margin={{ left: -10, right: 4, top: 8, bottom: 0 }}>
            <defs>
              <linearGradient id="capitalGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="hsl(265 50% 45%)" stopOpacity={0.3} />
                <stop offset="100%" stopColor="hsl(265 50% 45%)" stopOpacity={0.05} />
              </linearGradient>
              <linearGradient id="returnsGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--success)" stopOpacity={0.3} />
                <stop offset="100%" stopColor="var(--success)" stopOpacity={0.05} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" strokeOpacity={0.5} />
            <XAxis
              dataKey="date"
              tickLine={false}
              axisLine={false}
              tickMargin={2}
              tick={{ fill: "var(--muted-foreground)", fontSize: 9 }}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              tickMargin={2}
              width={45}
              tick={{ fill: "var(--muted-foreground)", fontSize: 9 }}
              tickFormatter={(value) => {
                if (value >= 1000000) return `₱${(value / 1000000).toFixed(1)}M`;
                if (value >= 1000) return `₱${(value / 1000).toFixed(0)}k`;
                return `₱${value}`;
              }}
            />
            <ChartTooltip
              cursor={{ stroke: "var(--border)", strokeWidth: 1 }}
              content={({ active, payload }) => {
                if (!active || !payload || !payload.length) return null;

                const data = payload[0].payload;
                return (
                  <div className="rounded-md border border-border bg-card p-3 shadow-card">
                    <p className="font-semibold text-foreground mb-2">{data.fullDate}</p>
                    <div className="space-y-1 text-sm">
                      <div className="flex justify-between gap-4">
                        <span className="text-muted-foreground">Capital:</span>
                        <span className="font-medium">₱{data.capital.toLocaleString('en-PH', { minimumFractionDigits: 0 })}</span>
                      </div>
                      <div className="flex justify-between gap-4">
                        <span className="text-muted-foreground">Returns:</span>
                        <span className="font-medium">₱{data.totalValue.toLocaleString('en-PH', { minimumFractionDigits: 0 })}</span>
                      </div>
                      <div className="flex justify-between gap-4 border-t border-border pt-1 mt-1">
                        <span className="text-muted-foreground">Net:</span>
                        <span className={`font-semibold ${data.isProfitable ? 'text-success' : 'text-danger'}`}>
                          {data.netProfit >= 0 ? '+' : ''}₱{data.netProfit.toLocaleString('en-PH', { minimumFractionDigits: 0 })}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              }}
            />
            {/* Capital line (baseline) */}
            <Area
              type="monotone"
              dataKey="capital"
              stroke="hsl(265 50% 45%)"
              fill="url(#capitalGradient)"
              strokeWidth={2}
            />
            {/* Total returns line */}
            <Area
              type="monotone"
              dataKey="totalValue"
              stroke="var(--success)"
              fill="url(#returnsGradient)"
              strokeWidth={2}
            />
          </AreaChart>
        </ChartContainer>
      </ModernCardContent>
    </ModernCard>
  );
}
