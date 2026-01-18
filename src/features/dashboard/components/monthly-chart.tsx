"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  XAxis,
  YAxis,
  Line,
  Legend,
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
  ChartTooltipContent,
} from "@/components/ui/chart";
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
  return (
    <ModernCard>
      <ModernCardHeader>
        <ModernCardTitle>Monthly Trends</ModernCardTitle>
        <ModernCardDescription>Track your income, deductions, and net pay over time</ModernCardDescription>
      </ModernCardHeader>
      <ModernCardContent>
        <ChartContainer config={chartConfig} className="h-[300px] w-full">
          <AreaChart data={data} margin={{ left: 12, right: 12 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis
              dataKey="month"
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
              content={<ChartTooltipContent
                indicator="dot"
                formatter={(value) => `₱${Number(value).toLocaleString('en-PH')}`}
              />}
            />
            <Area
              type="monotone"
              dataKey="income"
              stroke="var(--color-income)"
              fill="var(--color-income)"
              fillOpacity={0.3}
              strokeWidth={2}
            />
            <Area
              type="monotone"
              dataKey="deductions"
              stroke="var(--color-deductions)"
              fill="var(--color-deductions)"
              fillOpacity={0.3}
              strokeWidth={2}
            />
            <Line
              type="monotone"
              dataKey="net"
              stroke="var(--color-net)"
              strokeWidth={3}
              dot={{ fill: "var(--color-net)", r: 4 }}
              activeDot={{ r: 6 }}
            />
            <Legend
              verticalAlign="top"
              height={36}
              iconType="line"
              formatter={(value) => <span className="text-sm text-muted-foreground">{value}</span>}
            />
          </AreaChart>
        </ChartContainer>
      </ModernCardContent>
    </ModernCard>
  );
}
