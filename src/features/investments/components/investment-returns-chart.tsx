"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  XAxis,
  YAxis,
  Cell,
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

const chartConfig = {
  returns: {
    label: "Total Returns",
    color: "hsl(var(--chart-1))",
  },
} satisfies ChartConfig;

interface InvestmentReturnsChartProps {
  investments: Investment[];
}

export function InvestmentReturnsChart({ investments }: InvestmentReturnsChartProps) {
  // Calculate total returns for each parent investment
  const chartData = investments.map((inv) => {
    const capital = Number(inv.amount);

    // Sum up all child returns (interest/dividend payments)
    const totalReturns = inv.children?.reduce((sum, child) => {
      return sum + Number(child.amount);
    }, 0) || 0;

    // Determine if investment is profitable (returns > capital)
    const isProfitable = totalReturns > capital;

    return {
      name: inv.name.length > 20 ? inv.name.substring(0, 20) + "..." : inv.name,
      fullName: inv.name,
      capital,
      returns: totalReturns,
      netProfit: totalReturns - capital,
      isProfitable,
    };
  });

  return (
    <ModernCard>
      <ModernCardHeader>
        <ModernCardTitle>Investment Returns Overview</ModernCardTitle>
        <ModernCardDescription>
          Total returns per investment (Green = profitable, Red = below/equal to capital)
        </ModernCardDescription>
      </ModernCardHeader>
      <ModernCardContent>
        <ChartContainer config={chartConfig} className="h-[300px] w-full">
          <BarChart data={chartData} margin={{ left: 12, right: 12, top: 12, bottom: 12 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis
              dataKey="name"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              angle={-45}
              textAnchor="end"
              height={80}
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
                    <p className="font-semibold mb-2">{data.fullName}</p>
                    <div className="space-y-1 text-sm">
                      <div className="flex justify-between gap-4">
                        <span className="text-muted-foreground">Capital:</span>
                        <span className="font-medium">₱{data.capital.toLocaleString('en-PH', { minimumFractionDigits: 2 })}</span>
                      </div>
                      <div className="flex justify-between gap-4">
                        <span className="text-muted-foreground">Returns:</span>
                        <span className="font-medium">₱{data.returns.toLocaleString('en-PH', { minimumFractionDigits: 2 })}</span>
                      </div>
                      <div className="flex justify-between gap-4 border-t pt-1">
                        <span className="text-muted-foreground">Net:</span>
                        <span className={`font-semibold ${data.isProfitable ? 'text-emerald' : 'text-red-500'}`}>
                          {data.netProfit >= 0 ? '+' : ''}₱{data.netProfit.toLocaleString('en-PH', { minimumFractionDigits: 2 })}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              }}
            />
            <Bar dataKey="returns" radius={[8, 8, 0, 0]}>
              {chartData.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={entry.isProfitable ? "hsl(155 70% 50%)" : "hsl(25 95% 53%)"}
                />
              ))}
            </Bar>
          </BarChart>
        </ChartContainer>
      </ModernCardContent>
    </ModernCard>
  );
}
