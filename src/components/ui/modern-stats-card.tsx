import { cn } from "@/lib/utils";
import { LucideIcon } from "lucide-react";
import { ModernCard, ModernCardContent, ModernCardHeader } from "./modern-card";

interface ModernStatsCardProps {
  title: string;
  value: string | number;
  description?: string;
  icon?: LucideIcon;
  iconColor?: string;
  iconBgColor?: string;
  borderColor?: string;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  className?: string;
}

export function ModernStatsCard({
  title,
  value,
  description,
  icon: Icon,
  iconColor = "text-primary",
  iconBgColor = "bg-primary/10",
  borderColor = "border-l-primary",
  trend,
  className,
}: ModernStatsCardProps) {
  return (
    <ModernCard className={cn("border-l-4", borderColor, className)}>
      <ModernCardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          {Icon && (
            <div className={cn("p-2 rounded-lg", iconBgColor)}>
              <Icon className={cn("w-4 h-4", iconColor)} />
            </div>
          )}
        </div>
      </ModernCardHeader>
      <ModernCardContent>
        <div className="space-y-1">
          <p className="text-2xl font-bold">{value}</p>
          {description && (
            <p className="text-xs text-muted-foreground">{description}</p>
          )}
          {trend && (
            <div className="flex items-center gap-1 text-xs">
              <span
                className={cn(
                  "font-medium",
                  trend.isPositive ? "text-green-600" : "text-red-600"
                )}
              >
                {trend.isPositive ? "+" : ""}
                {trend.value}%
              </span>
              <span className="text-muted-foreground">from last month</span>
            </div>
          )}
        </div>
      </ModernCardContent>
    </ModernCard>
  );
}
