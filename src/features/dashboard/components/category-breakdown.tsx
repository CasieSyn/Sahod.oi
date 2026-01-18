"use client";

import { Pie, PieChart, Cell } from "recharts";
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
import type { CategoryBreakdown } from "@/types";

interface CategoryBreakdownChartProps {
  data: CategoryBreakdown[];
  type: "income" | "deduction";
}

export function CategoryBreakdownChart({ data, type }: CategoryBreakdownChartProps) {
  const filteredData = data.filter((item) => item.type === type);

  const chartConfig = filteredData.reduce((acc, item) => {
    acc[item.name] = {
      label: item.name,
      color: item.color,
    };
    return acc;
  }, {} as ChartConfig);

  const title = type === "income" ? "Income Breakdown" : "Deductions Breakdown";
  const description = type === "income"
    ? "Distribution of income by category"
    : "Distribution of deductions by category";

  if (filteredData.length === 0) {
    return (
      <ModernCard>
        <ModernCardHeader>
          <ModernCardTitle>{title}</ModernCardTitle>
          <ModernCardDescription>{description}</ModernCardDescription>
        </ModernCardHeader>
        <ModernCardContent className="flex h-[200px] items-center justify-center">
          <p className="text-muted-foreground">No data available</p>
        </ModernCardContent>
      </ModernCard>
    );
  }

  return (
    <ModernCard>
      <ModernCardHeader>
        <ModernCardTitle>{title}</ModernCardTitle>
        <ModernCardDescription>{description}</ModernCardDescription>
      </ModernCardHeader>
      <ModernCardContent>
        <ChartContainer config={chartConfig} className="mx-auto aspect-square h-[200px]">
          <PieChart>
            <ChartTooltip
              cursor={false}
              content={<ChartTooltipContent
                hideLabel
                formatter={(value) => `₱${Number(value).toLocaleString('en-PH')}`}
              />}
            />
            <Pie
              data={filteredData}
              dataKey="value"
              nameKey="name"
              innerRadius={50}
              outerRadius={80}
              paddingAngle={2}
            >
              {filteredData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
          </PieChart>
        </ChartContainer>
        <div className="mt-4 space-y-2">
          {filteredData.map((item) => {
            const total = filteredData.reduce((sum, d) => sum + d.value, 0);
            const percentage = total > 0 ? ((item.value / total) * 100).toFixed(1) : "0";
            return (
              <div key={item.name} className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 flex-1 min-w-0">
                  <div
                    className="size-3 rounded-full flex-shrink-0"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="text-sm text-muted-foreground truncate">{item.name}</span>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <span className="text-sm font-medium">{percentage}%</span>
                  <span className="text-xs text-muted-foreground">
                    ₱{item.value.toLocaleString('en-PH')}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </ModernCardContent>
    </ModernCard>
  );
}
