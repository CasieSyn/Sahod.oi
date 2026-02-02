"use client";

import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { Moon, Sun, Monitor, Check } from "lucide-react";
import { cn } from "@/lib/utils";

const themes = [
  {
    value: "light",
    label: "Light",
    description: "Classic light appearance",
    icon: Sun,
    preview: {
      bg: "bg-white",
      sidebar: "bg-gray-100",
      card: "bg-gray-50",
      text: "bg-gray-800",
    },
  },
  {
    value: "dark",
    label: "Dark",
    description: "Easy on the eyes",
    icon: Moon,
    preview: {
      bg: "bg-gray-900",
      sidebar: "bg-gray-800",
      card: "bg-gray-700",
      text: "bg-gray-300",
    },
  },
  {
    value: "system",
    label: "System",
    description: "Match device settings",
    icon: Monitor,
    preview: {
      bg: "bg-gradient-to-r from-white to-gray-900",
      sidebar: "bg-gradient-to-r from-gray-100 to-gray-800",
      card: "bg-gradient-to-r from-gray-50 to-gray-700",
      text: "bg-gradient-to-r from-gray-800 to-gray-300",
    },
  },
] as const;

export function ThemeSettings() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {themes.map((t) => (
            <div
              key={t.value}
              className="h-40 rounded-xl border border-border bg-muted animate-pulse"
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h3 className="font-medium text-foreground mb-1">Theme</h3>
        <p className="text-sm text-muted-foreground">
          Select your preferred appearance for the application.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {themes.map((t) => {
          const Icon = t.icon;
          const isActive = theme === t.value;
          return (
            <button
              key={t.value}
              type="button"
              onClick={() => setTheme(t.value)}
              className={cn(
                "relative flex flex-col rounded-xl border-2 transition-all duration-200 overflow-hidden group",
                isActive
                  ? "border-primary ring-2 ring-primary/20"
                  : "border-border hover:border-primary/50"
              )}
            >
              {/* Theme Preview */}
              <div className={cn("h-24 p-3 relative", t.preview.bg)}>
                {/* Mini UI Preview */}
                <div className="flex h-full gap-2">
                  {/* Sidebar */}
                  <div className={cn("w-8 rounded", t.preview.sidebar)} />
                  {/* Content */}
                  <div className="flex-1 space-y-2">
                    <div className={cn("h-3 w-3/4 rounded", t.preview.card)} />
                    <div className={cn("h-2 w-1/2 rounded", t.preview.text, "opacity-50")} />
                    <div className={cn("h-8 rounded", t.preview.card)} />
                  </div>
                </div>

                {/* Active Checkmark */}
                {isActive && (
                  <div className="absolute top-2 right-2 size-5 rounded-full bg-primary flex items-center justify-center">
                    <Check className="size-3 text-primary-foreground" />
                  </div>
                )}
              </div>

              {/* Theme Info */}
              <div className="p-4 bg-card border-t border-border">
                <div className="flex items-center gap-2">
                  <Icon
                    className={cn(
                      "size-4",
                      isActive ? "text-primary" : "text-muted-foreground"
                    )}
                  />
                  <span
                    className={cn(
                      "font-medium text-sm",
                      isActive ? "text-primary" : "text-foreground"
                    )}
                  >
                    {t.label}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  {t.description}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      <p className="text-xs text-muted-foreground bg-muted/50 p-3 rounded-lg">
        <strong>Tip:</strong> System theme will automatically switch between light and dark
        based on your device&apos;s appearance settings.
      </p>
    </div>
  );
}
