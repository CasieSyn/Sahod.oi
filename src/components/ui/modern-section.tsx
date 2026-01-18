"use client";

import { cn } from "@/lib/utils";
import { useState } from "react";

interface ModernSectionTab {
  name: string;
  value: string;
}

interface ModernSectionProps {
  title: string;
  description?: string;
  tabs?: ModernSectionTab[];
  defaultTab?: string;
  onTabChange?: (tab: string) => void;
  children?: React.ReactNode;
  className?: string;
}

export function ModernSection({
  title,
  description,
  tabs,
  defaultTab,
  onTabChange,
  children,
  className,
}: ModernSectionProps) {
  const [activeTab, setActiveTab] = useState(defaultTab || tabs?.[0]?.value || "");

  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
    onTabChange?.(tab);
  };

  return (
    <div className={cn("space-y-4", className)}>
      <div className="space-y-1">
        <h2 className="text-2xl font-bold tracking-tight">{title}</h2>
        {description && (
          <p className="text-sm text-muted-foreground">{description}</p>
        )}
      </div>

      {tabs && tabs.length > 0 && (
        <div className="flex items-center gap-6 border-b border-border">
          {tabs.map((tab) => (
            <button
              key={tab.value}
              onClick={() => handleTabChange(tab.value)}
              className={cn(
                "text-sm font-medium py-3 border-b-2 transition-colors",
                activeTab === tab.value
                  ? "text-foreground border-foreground"
                  : "text-muted-foreground border-transparent hover:text-foreground"
              )}
            >
              {tab.name}
            </button>
          ))}
        </div>
      )}

      {children}
    </div>
  );
}
