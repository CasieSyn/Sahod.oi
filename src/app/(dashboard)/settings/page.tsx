"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Header } from "@/components/layout/header";
import { ProfileForm } from "@/features/settings/components/profile-form";
import { ThemeSettings } from "@/features/settings/components/theme-settings";
import { CategoriesSettings } from "@/features/settings/components/categories-settings";
import { PreferencesSettings } from "@/features/settings/components/preferences-settings";
import { User, Palette, Tag, Settings2, ChevronRight, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  FEATURE_COLUMNS,
  isInvestmentsEnabled,
  isSavingsEnabled,
} from "@/lib/feature-settings";
import type { Profile, Category } from "@/types";

const settingsTabs = [
  {
    id: "profile",
    label: "Profile",
    description: "Manage your personal information",
    icon: User,
  },
  {
    id: "appearance",
    label: "Appearance",
    description: "Customize the app theme",
    icon: Palette,
  },
  {
    id: "preferences",
    label: "Preferences",
    description: "Currency, dates, and more",
    icon: Settings2,
  },
  {
    id: "categories",
    label: "Categories",
    description: "Income and deduction types",
    icon: Tag,
  },
] as const;

type TabId = (typeof settingsTabs)[number]["id"];

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState<TabId>("profile");
  const [profile, setProfile] = useState<Profile | null>(null);
  const [email, setEmail] = useState("");
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) return;

      const [profileResult, categoriesResult] = await Promise.all([
        supabase.from("profiles").select("*").eq("id", user.id).single(),
        supabase.from("categories").select("*").eq("user_id", user.id).order("name"),
      ]);

      setProfile(profileResult.data as Profile | null);
      setEmail(user.email || "");
      setCategories((categoriesResult.data || []) as Category[]);
      setLoading(false);
    }

    loadData();
  }, []);

  if (loading) {
    return (
      <div className="flex-1 bg-background">
        <Header title="Settings" />
        <div className="flex items-center justify-center h-[60vh]">
          <Loader2 className="size-8 animate-spin text-muted-foreground" />
        </div>
      </div>
    );
  }

  const activeTabData = settingsTabs.find((tab) => tab.id === activeTab);

  return (
    <div className="flex-1 bg-background">
      <Header title="Settings" />
      <div className="p-4 sm:p-6 lg:p-8">
        {/* Page Header */}
        <div className="mb-6 lg:mb-8">
          <h1 className="text-2xl font-semibold text-foreground">Settings</h1>
          <p className="text-muted-foreground mt-1">
            Manage your account and app preferences
          </p>
        </div>

        <div className="flex flex-col lg:flex-row gap-6 lg:gap-8">
          {/* Sidebar Navigation */}
          <nav className="lg:w-64 shrink-0">
            <div className="flex lg:flex-col gap-2 overflow-x-auto lg:overflow-visible pb-2 lg:pb-0 -mx-4 px-4 lg:mx-0 lg:px-0">
              {settingsTabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={cn(
                      "flex items-center gap-3 px-4 py-3 rounded-xl text-left transition-all duration-200 min-w-[140px] lg:min-w-0 lg:w-full group",
                      isActive
                        ? "bg-primary text-primary-foreground shadow-md shadow-primary/25"
                        : "hover:bg-muted/80 text-muted-foreground hover:text-foreground"
                    )}
                  >
                    <div
                      className={cn(
                        "size-9 rounded-lg flex items-center justify-center shrink-0 transition-colors",
                        isActive
                          ? "bg-primary-foreground/20"
                          : "bg-muted group-hover:bg-background"
                      )}
                    >
                      <Icon className="size-4" />
                    </div>
                    <div className="hidden lg:block min-w-0">
                      <p className={cn("font-medium text-sm", isActive && "text-primary-foreground")}>
                        {tab.label}
                      </p>
                      <p
                        className={cn(
                          "text-xs truncate",
                          isActive ? "text-primary-foreground/70" : "text-muted-foreground"
                        )}
                      >
                        {tab.description}
                      </p>
                    </div>
                    <span className="lg:hidden text-sm font-medium">{tab.label}</span>
                    <ChevronRight
                      className={cn(
                        "size-4 ml-auto hidden lg:block transition-transform",
                        isActive ? "text-primary-foreground/70" : "text-muted-foreground/50",
                        isActive && "translate-x-0.5"
                      )}
                    />
                  </button>
                );
              })}
            </div>
          </nav>

          {/* Content Area */}
          <div className="flex-1 min-w-0">
            <div className="rounded-2xl border border-border bg-card shadow-sm overflow-hidden">
              {/* Content Header */}
              <div className="px-6 py-5 border-b border-border bg-muted/30">
                <div className="flex items-center gap-3">
                  {activeTabData && (
                    <>
                      <div className="size-10 rounded-xl bg-primary/10 flex items-center justify-center">
                        <activeTabData.icon className="size-5 text-primary" />
                      </div>
                      <div>
                        <h2 className="font-semibold text-lg text-foreground">
                          {activeTabData.label}
                        </h2>
                        <p className="text-sm text-muted-foreground">
                          {activeTabData.description}
                        </p>
                      </div>
                    </>
                  )}
                </div>
              </div>

              {/* Content Body */}
              <div className="p-6">
                {activeTab === "profile" && (
                  <ProfileForm profile={profile} email={email} />
                )}
                {activeTab === "appearance" && <ThemeSettings />}
                {activeTab === "preferences" && (
                  <PreferencesSettings
                    investmentsEnabled={isInvestmentsEnabled(profile)}
                    savingsEnabled={isSavingsEnabled(profile)}
                    onFeatureChange={(feature, enabled) =>
                      setProfile((current) =>
                        current
                          ? { ...current, [FEATURE_COLUMNS[feature]]: enabled }
                          : current
                      )
                    }
                  />
                )}
                {activeTab === "categories" && (
                  <CategoriesSettings categories={categories} />
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
