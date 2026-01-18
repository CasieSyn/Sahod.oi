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

  // If no data, show empty state
  if (chartData.length === 0) {
    return (
      <ModernCard>
        <ModernCardHeader>
          <ModernCardTitle>Portfolio Growth Timeline</ModernCardTitle>
          <ModernCardDescription>
            Track your investment growth over time
          </ModernCardDescription>
        </ModernCardHeader>
        <ModernCardContent>
          <div className="h-[300px] flex items-center justify-center text-muted-foreground">
            No investment data available
          </div>
        </ModernCardContent>
      </ModernCard>
    );
  }

  return (
    <ModernCard>
      <ModernCardHeader>
        <ModernCardTitle>Portfolio Growth Timeline</ModernCardTitle>
        <ModernCardDescription>
          Capital invested vs total returns over time
        </ModernCardDescription>
      </ModernCardHeader>
      <ModernCardContent>
        <ChartContainer config={chartConfig} className="h-[300px] w-full">
          <AreaChart data={chartData} margin={{ left: 12, right: 12 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis
              dataKey="date"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              tickFormatter={(value) => {
                if (value >= 1000) {
                  return `₱${(value / 1000).toFixed(0)}k`;
                }
                return `₱${value}`;
              }}
            />
            <ChartTooltip
              cursor={false}
              content={({ active, payload }) => {
                if (!active || !payload || !payload.length) return null;

                const data = payload[0].payload;
                return (
                  <div className="rounded-lg border bg-background p-3 shadow-md">
                    <p className="font-semibold mb-2">{data.fullDate}</p>
                    <div className="space-y-1 text-sm">
                      <div className="flex justify-between gap-4">
                        <span className="text-muted-foreground">Capital:</span>
                        <span className="font-medium">₱{data.capital.toLocaleString('en-PH', { minimumFractionDigits: 2 })}</span>
                      </div>
                      <div className="flex justify-between gap-4">
                        <span className="text-muted-foreground">Returns:</span>
                        <span className="font-medium">₱{data.totalValue.toLocaleString('en-PH', { minimumFractionDigits: 2 })}</span>
                      </div>
                      <div className="flex justify-between gap-4 border-t pt-1">
                        <span className="text-muted-foreground">Net Profit:</span>
                        <span className={`font-semibold ${data.isProfitable ? 'text-emerald' : 'text-red-500'}`}>
                          {data.netProfit >= 0 ? '+' : ''}₱{data.netProfit.toLocaleString('en-PH', { minimumFractionDigits: 2 })}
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
              stroke="hsl(265 50% 25%)"
              fill="hsl(265 50% 25% / 0.2)"
              strokeWidth={2}
            />
            {/* Total returns line */}
            <Area
              type="monotone"
              dataKey="totalValue"
              stroke="hsl(155 70% 50%)"
              fill="hsl(155 70% 50% / 0.2)"
              strokeWidth={2}
            />
          </AreaChart>
        </ChartContainer>
      </ModernCardContent>
    </ModernCard>
  );
}
