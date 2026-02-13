"use client";

import { cn } from "@/lib/utils";
import { type LucideIcon } from "lucide-react";

interface FloatingBadgeProps {
  icon: LucideIcon;
  label: string;
  value?: string;
  className?: string;
  delay?: number;
}

export function FloatingBadge({ icon: Icon, label, value, className, delay = 0 }: FloatingBadgeProps) {
  return (
    <div
      className={cn(
        "absolute bg-card border border-border rounded-lg shadow-lg px-3 py-2 flex items-center gap-2 pointer-events-none opacity-0",
        className
      )}
      style={{
        animation: `fadeUp 0.8s ease-out ${delay}ms forwards, float 6s ease-in-out ${delay + 800}ms infinite`,
      }}
    >
      <Icon className="h-3.5 w-3.5 text-primary shrink-0" />
      <div className="flex items-center gap-1.5">
        <span className="text-[11px] text-muted-foreground whitespace-nowrap">{label}</span>
        {value && (
          <span className="text-[11px] font-semibold text-foreground whitespace-nowrap">{value}</span>
        )}
      </div>
    </div>
  );
}
