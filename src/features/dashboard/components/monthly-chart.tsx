"use client";

import {
  Area,
  CartesianGrid,
  XAxis,
  YAxis,
  Line,
  ComposedChart,
} from "recharts";
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { cn } from "@/lib/utils";
import type { MonthlyData } from "@/types";

const chartConfig = {
  income: {
    label: "Income",
    color: "var(--chart-1)",
  },
  deductions: {
    label: "Deductions",
    color: "var(--chart-5)",
  },
  net: {
    label: "Net Pay",
    color: "var(--chart-2)",
  },
} satisfies ChartConfig;

interface MonthlyChartProps {
  data: MonthlyData[];
}

export function MonthlyChart({ data }: MonthlyChartProps) {
  // Calculate totals for the summary
  const totalIncome = data.reduce((sum, d) => sum + d.income, 0);
  const totalDeductions = data.reduce((sum, d) => sum + d.deductions, 0);
  const totalNet = data.reduce((sum, d) => sum + d.net, 0);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("en-PH", {
      style: "currency",
      currency: "PHP",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  return (
    <div className="rounded-md border border-border bg-card shadow-card h-full flex flex-col">
      {/* Header */}
      <div className="p-4 pb-2 border-b border-border">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold text-foreground">Revenue Overview</h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              Income vs deductions over time
            </p>
          </div>
          {/* Legend */}
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded-sm bg-[var(--chart-1)]" />
              <span className="text-xs text-muted-foreground">Income</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded-sm bg-[var(--chart-5)]" />
              <span className="text-xs text-muted-foreground">Deductions</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-0.5 bg-[var(--chart-2)]" />
              <span className="text-xs text-muted-foreground">Net</span>
            </div>
          </div>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-3 gap-4 p-4 border-b border-border bg-muted/30">
        <div>
          <p className="text-xs text-muted-foreground mb-0.5">Total Income</p>
          <p className="text-lg font-semibold text-primary">{formatCurrency(totalIncome)}</p>
        </div>
        <div>
          <p className="text-xs text-muted-foreground mb-0.5">Total Deductions</p>
          <p className="text-lg font-semibold text-danger">{formatCurrency(totalDeductions)}</p>
        </div>
        <div>
          <p className="text-xs text-muted-foreground mb-0.5">Net Total</p>
          <p className={cn(
            "text-lg font-semibold",
            totalNet >= 0 ? "text-success" : "text-danger"
          )}>
            {formatCurrency(totalNet)}
          </p>
        </div>
      </div>

      {/* Chart */}
      <div className="p-4 flex-1 min-h-0">
        <ChartContainer config={chartConfig} className="h-full w-full min-h-[180px]">
          <ComposedChart data={data} margin={{ left: 0, right: 8, top: 8, bottom: 0 }}>
            <defs>
              <linearGradient id="incomeGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--chart-1)" stopOpacity={0.3} />
                <stop offset="100%" stopColor="var(--chart-1)" stopOpacity={0.05} />
              </linearGradient>
              <linearGradient id="deductionsGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--chart-5)" stopOpacity={0.3} />
                <stop offset="100%" stopColor="var(--chart-5)" stopOpacity={0.05} />
              </linearGradient>
            </defs>
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="var(--border)"
              strokeOpacity={0.5}
            />
            <XAxis
              dataKey="month"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
              width={60}
              tickFormatter={(value) => {
                if (value >= 1000000) {
                  return `₱${(value / 1000000).toFixed(1)}M`;
                }
                if (value >= 1000) {
                  return `₱${(value / 1000).toFixed(0)}k`;
                }
                return `₱${value}`;
              }}
            />
            <ChartTooltip
              cursor={{ stroke: "var(--border)", strokeWidth: 1 }}
              content={
                <ChartTooltipContent
                  indicator="dot"
                  formatter={(value) => formatCurrency(Number(value))}
                />
              }
            />
            <Area
              type="monotone"
              dataKey="income"
              stroke="var(--chart-1)"
              fill="url(#incomeGradient)"
              strokeWidth={2}
            />
            <Area
              type="monotone"
              dataKey="deductions"
              stroke="var(--chart-5)"
              fill="url(#deductionsGradient)"
              strokeWidth={2}
            />
            <Line
              type="monotone"
              dataKey="net"
              stroke="var(--chart-2)"
              strokeWidth={2.5}
              dot={{ fill: "var(--chart-2)", r: 3, strokeWidth: 0 }}
              activeDot={{ r: 5, strokeWidth: 2, stroke: "var(--card)" }}
            />
          </ComposedChart>
        </ChartContainer>
      </div>
    </div>
  );
}
