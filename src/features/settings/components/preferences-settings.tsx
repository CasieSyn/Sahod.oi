"use client";

import { useState, useEffect, useTransition } from "react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { updateFeatureEnabled } from "@/features/settings/actions/update-feature-enabled";
import type { FeatureKey } from "@/lib/feature-settings";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { Coins, Calendar, CalendarDays, CheckCircle2, TrendingUp, Landmark } from "lucide-react";

const PREFERENCES_KEY = "sahod_preferences";

interface Preferences {
  currency: string;
  dateFormat: string;
  startOfWeek: string;
}

const defaultPreferences: Preferences = {
  currency: "PHP",
  dateFormat: "MMM d, yyyy",
  startOfWeek: "monday",
};

const currencies = [
  { value: "PHP", label: "Philippine Peso", symbol: "₱" },
  { value: "USD", label: "US Dollar", symbol: "$" },
  { value: "EUR", label: "Euro", symbol: "€" },
  { value: "GBP", label: "British Pound", symbol: "£" },
  { value: "JPY", label: "Japanese Yen", symbol: "¥" },
];

const dateFormats = [
  { value: "MMM d, yyyy", label: "Jan 1, 2025" },
  { value: "d MMM yyyy", label: "1 Jan 2025" },
  { value: "MM/dd/yyyy", label: "01/01/2025" },
  { value: "dd/MM/yyyy", label: "01/01/2025 (DD/MM)" },
  { value: "yyyy-MM-dd", label: "2025-01-01" },
];

const weekStarts = [
  { value: "sunday", label: "Sunday" },
  { value: "monday", label: "Monday" },
  { value: "saturday", label: "Saturday" },
];

interface SettingCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  children: React.ReactNode;
}

function SettingCard({ icon, title, description, children }: SettingCardProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl border border-border bg-muted/30 hover:bg-muted/50 transition-colors">
      <div className="flex items-start gap-3">
        <div className="size-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
          {icon}
        </div>
        <div>
          <h4 className="font-medium text-foreground">{title}</h4>
          <p className="text-sm text-muted-foreground">{description}</p>
        </div>
      </div>
      <div className="sm:w-48 shrink-0">{children}</div>
    </div>
  );
}

interface FeatureToggleProps {
  feature: FeatureKey;
  label: string;
  initialEnabled: boolean;
  /** Lets the settings page keep its copy of the profile in step */
  onChange?: (feature: FeatureKey, enabled: boolean) => void;
}

/** On/off switch for one optional feature, saved to the user's profile. */
function FeatureToggle({ feature, label, initialEnabled, onChange }: FeatureToggleProps) {
  const router = useRouter();
  const [enabled, setEnabled] = useState(initialEnabled);
  const [saving, startTransition] = useTransition();

  const toggle = () => {
    const next = !enabled;
    setEnabled(next); // show the change right away, undo below if saving fails

    startTransition(async () => {
      const result = await updateFeatureEnabled(feature, next);

      if ("error" in result) {
        setEnabled(!next);
        toast.error(result.error);
        return;
      }

      onChange?.(feature, next);
      toast.success(`${label} turned ${next ? "on" : "off"}`, {
        icon: <CheckCircle2 className="size-4 text-success" />,
      });
      // Re-render the layout so the sidebar menu updates
      router.refresh();
    });
  };

  return (
    <div className="flex items-center gap-3 sm:justify-end">
      <span className="text-sm text-muted-foreground">{enabled ? "On" : "Off"}</span>
      <button
        type="button"
        role="switch"
        aria-checked={enabled}
        aria-label={`Enable ${label}`}
        disabled={saving}
        onClick={toggle}
        className={cn(
          "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
          "disabled:opacity-60 disabled:cursor-not-allowed",
          enabled ? "bg-primary" : "bg-muted-foreground/30"
        )}
      >
        <span
          className={cn(
            "inline-block size-5 rounded-full bg-background shadow transition-transform",
            enabled ? "translate-x-[22px]" : "translate-x-0.5"
          )}
        />
      </button>
    </div>
  );
}

interface PreferencesSettingsProps {
  /** Current value of profiles.investments_enabled */
  investmentsEnabled?: boolean;
  /** Current value of profiles.savings_enabled */
  savingsEnabled?: boolean;
  onFeatureChange?: (feature: FeatureKey, enabled: boolean) => void;
}

export function PreferencesSettings({
  investmentsEnabled = true,
  savingsEnabled = true,
  onFeatureChange,
}: PreferencesSettingsProps = {}) {
  const [preferences, setPreferences] = useState<Preferences>(defaultPreferences);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const saved = localStorage.getItem(PREFERENCES_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setPreferences({ ...defaultPreferences, ...parsed });
      } catch {
        // Use defaults if parsing fails
      }
    }
  }, []);

  const updatePreference = <K extends keyof Preferences>(key: K, value: Preferences[K]) => {
    const newPreferences = { ...preferences, [key]: value };
    setPreferences(newPreferences);
    localStorage.setItem(PREFERENCES_KEY, JSON.stringify(newPreferences));
    toast.success("Preference saved", {
      icon: <CheckCircle2 className="size-4 text-success" />,
    });
  };

  if (!mounted) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-24 rounded-xl border border-border bg-muted animate-pulse"
          />
        ))}
      </div>
    );
  }

  const selectedCurrency = currencies.find((c) => c.value === preferences.currency);

  return (
    <div className="space-y-6">
      <div>
        <h3 className="font-medium text-foreground mb-1">Regional Settings</h3>
        <p className="text-sm text-muted-foreground">
          Customize how data is displayed throughout the application.
        </p>
      </div>

      <div className="space-y-4">
        {/* Currency */}
        <SettingCard
          icon={<Coins className="size-5 text-primary" />}
          title="Currency"
          description="Used for displaying monetary amounts"
        >
          <Select
            value={preferences.currency}
            onValueChange={(value) => updatePreference("currency", value)}
          >
            <SelectTrigger className="h-10">
              <SelectValue>
                {selectedCurrency && (
                  <span className="flex items-center gap-2">
                    <span className="font-mono text-primary">{selectedCurrency.symbol}</span>
                    <span>{selectedCurrency.value}</span>
                  </span>
                )}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {currencies.map((currency) => (
                <SelectItem key={currency.value} value={currency.value}>
                  <span className="flex items-center gap-2">
                    <span className="font-mono w-4">{currency.symbol}</span>
                    <span>{currency.label}</span>
                  </span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </SettingCard>

        {/* Date Format */}
        <SettingCard
          icon={<Calendar className="size-5 text-primary" />}
          title="Date Format"
          description="How dates appear in the app"
        >
          <Select
            value={preferences.dateFormat}
            onValueChange={(value) => updatePreference("dateFormat", value)}
          >
            <SelectTrigger className="h-10">
              <SelectValue placeholder="Select format" />
            </SelectTrigger>
            <SelectContent>
              {dateFormats.map((format) => (
                <SelectItem key={format.value} value={format.value}>
                  {format.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </SettingCard>

        {/* Start of Week */}
        <SettingCard
          icon={<CalendarDays className="size-5 text-primary" />}
          title="Start of Week"
          description="For calendar and weekly views"
        >
          <Select
            value={preferences.startOfWeek}
            onValueChange={(value) => updatePreference("startOfWeek", value)}
          >
            <SelectTrigger className="h-10">
              <SelectValue placeholder="Select day" />
            </SelectTrigger>
            <SelectContent>
              {weekStarts.map((day) => (
                <SelectItem key={day.value} value={day.value}>
                  {day.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </SettingCard>
      </div>

      <p className="text-xs text-muted-foreground bg-muted/50 p-3 rounded-lg">
        <strong>Note:</strong> These preferences are stored locally in your browser and will
        persist across sessions.
      </p>

      {/* Features (saved to the account, not the browser) */}
      <div className="pt-2">
        <h3 className="font-medium text-foreground mb-1">Features</h3>
        <p className="text-sm text-muted-foreground">
          Turn off parts of the app you don&apos;t use. This is saved to your account.
        </p>
      </div>

      <div className="space-y-4">
        <SettingCard
          icon={<TrendingUp className="size-5 text-primary" />}
          title="Investments"
          description="When off, the Investments menu is hidden and investment income and reminders are left out of the dashboard, records, budget and reminders. Nothing is deleted."
        >
          <FeatureToggle
            feature="investments"
            label="Investments"
            initialEnabled={investmentsEnabled}
            onChange={onFeatureChange}
          />
        </SettingCard>

        <SettingCard
          icon={<Landmark className="size-5 text-primary" />}
          title="Savings"
          description="When off, the Savings menu is hidden. Your goals and their history are kept."
        >
          <FeatureToggle
            feature="savings"
            label="Savings"
            initialEnabled={savingsEnabled}
            onChange={onFeatureChange}
          />
        </SettingCard>
      </div>
    </div>
  );
}
