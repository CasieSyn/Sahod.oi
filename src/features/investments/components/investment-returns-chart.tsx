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
      // Shorter name for mobile
      name: inv.name.length > 10 ? inv.name.substring(0, 10) + "..." : inv.name,
      fullName: inv.name,
      capital,
      returns: totalReturns,
      netProfit: totalReturns - capital,
      isProfitable,
    };
  });

  // Calculate totals for summary
  const totalCapital = chartData.reduce((sum, d) => sum + d.capital, 0);
  const totalReturns = chartData.reduce((sum, d) => sum + d.returns, 0);
  const totalNetProfit = totalReturns - totalCapital;
  const isOverallProfitable = totalNetProfit > 0;

  return (
    <ModernCard>
      <ModernCardHeader className="pb-2">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <ModernCardTitle>Returns Overview</ModernCardTitle>
            <ModernCardDescription>
              Total returns per investment
            </ModernCardDescription>
          </div>
          <div className="text-left sm:text-right">
            <p className="text-xs text-muted-foreground">Net Profit</p>
            <p className={`text-base sm:text-lg font-bold ${isOverallProfitable ? 'text-success' : 'text-danger'}`}>
              {totalNetProfit >= 0 ? '+' : ''}₱{totalNetProfit.toLocaleString('en-PH', { minimumFractionDigits: 0 })}
            </p>
          </div>
        </div>
      </ModernCardHeader>
      <ModernCardContent className="pt-2 px-1 sm:px-4">
        <ChartContainer config={chartConfig} className="h-[200px] sm:h-[250px] w-full">
          <BarChart data={chartData} margin={{ left: -10, right: 4, top: 8, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" strokeOpacity={0.5} />
            <XAxis
              dataKey="name"
              tickLine={false}
              axisLine={false}
              tickMargin={2}
              angle={-45}
              textAnchor="end"
              height={50}
              tick={{ fill: "var(--muted-foreground)", fontSize: 9 }}
              interval={0}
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
              cursor={{ fill: "var(--muted)", opacity: 0.2 }}
              content={({ active, payload }) => {
                if (!active || !payload || !payload.length) return null;

                const data = payload[0].payload;
                return (
                  <div className="rounded-md border border-border bg-card p-3 shadow-card">
                    <p className="font-semibold text-foreground mb-2">{data.fullName}</p>
                    <div className="space-y-1 text-sm">
                      <div className="flex justify-between gap-4">
                        <span className="text-muted-foreground">Capital:</span>
                        <span className="font-medium">₱{data.capital.toLocaleString('en-PH', { minimumFractionDigits: 0 })}</span>
                      </div>
                      <div className="flex justify-between gap-4">
                        <span className="text-muted-foreground">Returns:</span>
                        <span className="font-medium">₱{data.returns.toLocaleString('en-PH', { minimumFractionDigits: 0 })}</span>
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
            <Bar dataKey="returns" radius={[4, 4, 0, 0]}>
              {chartData.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={entry.isProfitable ? "var(--success)" : "var(--warning)"}
                />
              ))}
            </Bar>
          </BarChart>
        </ChartContainer>
      </ModernCardContent>
    </ModernCard>
  );
}
