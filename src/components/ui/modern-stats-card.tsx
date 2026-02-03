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
      <ModernCardHeader className="pb-1 sm:pb-2">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs sm:text-sm font-medium text-muted-foreground truncate">{title}</p>
          {Icon && (
            <div className={cn("p-1.5 sm:p-2 rounded-lg shrink-0", iconBgColor)}>
              <Icon className={cn("w-3.5 h-3.5 sm:w-4 sm:h-4", iconColor)} />
            </div>
          )}
        </div>
      </ModernCardHeader>
      <ModernCardContent className="pt-0">
        <div className="space-y-1">
          <p className="text-lg sm:text-2xl font-bold truncate">{value}</p>
          {description && (
            <p className="text-xs text-muted-foreground">{description}</p>
          )}
          {trend && (
            <div className="flex items-center gap-1 text-xs flex-wrap">
              <span
                className={cn(
                  "font-medium",
                  trend.isPositive ? "text-green-600" : "text-red-600"
                )}
              >
                {trend.isPositive ? "+" : ""}
                {trend.value.toFixed(2)}%
              </span>
              <span className="text-muted-foreground">from last month</span>
            </div>
          )}
        </div>
      </ModernCardContent>
    </ModernCard>
  );
}
