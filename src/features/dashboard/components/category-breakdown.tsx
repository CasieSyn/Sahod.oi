"use client";

import { Pie, PieChart, Cell } from "recharts";
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { TrendingUp, TrendingDown } from "lucide-react";
import { cn } from "@/lib/utils";
import type { CategoryBreakdown } from "@/types";

interface CategoryBreakdownChartProps {
  data: CategoryBreakdown[];
  type: "income" | "deduction";
}

export function CategoryBreakdownChart({ data, type }: CategoryBreakdownChartProps) {
  const filteredData = data.filter((item) => item.type === type);
  const total = filteredData.reduce((sum, d) => sum + d.value, 0);

  const chartConfig = filteredData.reduce((acc, item) => {
    acc[item.name] = {
      label: item.name,
      color: item.color,
    };
    return acc;
  }, {} as ChartConfig);

  const title = type === "income" ? "Income Sources" : "Deductions";
  const Icon = type === "income" ? TrendingUp : TrendingDown;
  const iconColor = type === "income" ? "text-success" : "text-danger";
  const iconBg = type === "income" ? "bg-success/10" : "bg-danger/10";

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("en-PH", {
      style: "currency",
      currency: "PHP",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  if (filteredData.length === 0) {
    return (
      <div className="rounded-md border border-border bg-card shadow-card p-4">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h3 className="text-sm font-semibold text-foreground">{title}</h3>
            <p className="text-xs text-muted-foreground">Category distribution</p>
          </div>
          <div className={cn("rounded-lg p-2", iconBg)}>
            <Icon className={cn("size-4", iconColor)} />
          </div>
        </div>
        <div className="flex h-[180px] items-center justify-center">
          <p className="text-sm text-muted-foreground">No data available</p>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-md border border-border bg-card shadow-card p-4">
      {/* Header */}
      <div className="flex items-start justify-between mb-2">
        <div>
          <h3 className="text-sm font-semibold text-foreground">{title}</h3>
          <p className="text-xs text-muted-foreground">Category distribution</p>
        </div>
        <div className={cn("rounded-lg p-2", iconBg)}>
          <Icon className={cn("size-4", iconColor)} />
        </div>
      </div>

      {/* Total */}
      <div className="mb-3">
        <span className={cn("text-2xl font-bold", type === "income" ? "text-success" : "text-danger")}>
          {formatCurrency(total)}
        </span>
      </div>

      {/* Chart and Legend side by side */}
      <div className="flex items-center gap-4">
        {/* Donut Chart */}
        <div className="flex-shrink-0">
          <ChartContainer config={chartConfig} className="w-[100px] h-[100px]">
            <PieChart>
              <ChartTooltip
                cursor={false}
                content={
                  <ChartTooltipContent
                    hideLabel
                    formatter={(value) => formatCurrency(Number(value))}
                  />
                }
              />
              <Pie
                data={filteredData}
                dataKey="value"
                nameKey="name"
                innerRadius={28}
                outerRadius={45}
                paddingAngle={2}
                strokeWidth={0}
              >
                {filteredData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
            </PieChart>
          </ChartContainer>
        </div>

        {/* Legend */}
        <div className="flex-1 space-y-1.5 overflow-hidden">
          {filteredData.slice(0, 4).map((item) => {
            const percentage = total > 0 ? ((item.value / total) * 100).toFixed(0) : "0";
            return (
              <div key={item.name} className="flex items-center gap-2">
                <div
                  className="size-2.5 rounded-full flex-shrink-0"
                  style={{ backgroundColor: item.color }}
                />
                <span className="text-xs text-muted-foreground truncate flex-1">
                  {item.name}
                </span>
                <span className="text-xs font-medium text-foreground">
                  {percentage}%
                </span>
              </div>
            );
          })}
          {filteredData.length > 4 && (
            <p className="text-xs text-muted-foreground">
              +{filteredData.length - 4} more
            </p>
          )}
        </div>
      </div>

      {/* Detailed breakdown */}
      <div className="mt-4 pt-3 border-t border-border space-y-2">
        {filteredData.slice(0, 3).map((item) => {
          const percentage = total > 0 ? (item.value / total) * 100 : 0;
          return (
            <div key={item.name}>
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="text-muted-foreground truncate">{item.name}</span>
                <span className="font-medium">{formatCurrency(item.value)}</span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-muted/50 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${percentage}%`,
                    backgroundColor: item.color,
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
