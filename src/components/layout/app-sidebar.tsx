"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Receipt,
  Tags,
  Settings,
  LogOut,
  PiggyBank,
  Bell,
  TrendingUp,
  ChevronsLeft,
  ChevronsRight,
  Wallet,
  Landmark,
} from "lucide-react";
import { User } from "@supabase/supabase-js";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  useSidebar,
} from "@/components/ui/sidebar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import type { Profile } from "@/types";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { logout } from "@/features/auth/actions/logout";
import { cn } from "@/lib/utils";
import { isInvestmentsEnabled, isSavingsEnabled } from "@/lib/feature-settings";

const navItems = [
  {
    title: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    title: "Records",
    href: "/records",
    icon: Receipt,
  },
  {
    title: "Investments",
    href: "/investments",
    icon: TrendingUp,
  },
  {
    title: "Savings",
    href: "/savings",
    icon: Landmark,
  },
  {
    title: "Budget",
    href: "/budget",
    icon: PiggyBank,
  },
  {
    title: "Expenses",
    href: "/expenses",
    icon: Wallet,
  },
  {
    title: "Categories",
    href: "/categories",
    icon: Tags,
  },
  {
    title: "Reminders",
    href: "/reminders",
    icon: Bell,
  },
  {
    title: "Settings",
    href: "/settings",
    icon: Settings,
  },
];

interface AppSidebarProps {
  user: User;
  profile: Profile | null;
}

function SidebarNavContent({ user, profile }: AppSidebarProps) {
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);
  const { setOpenMobile, state, toggleSidebar } = useSidebar();

  useEffect(() => {
    setMounted(true);
  }, []);

  // Get initials from full name or email
  const displayName = profile?.full_name || user.email?.split("@")[0] || "User";
  const initials = profile?.full_name
    ? profile.full_name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2)
    : user.email?.slice(0, 2).toUpperCase() || "U";

  const handleNavClick = () => {
    setOpenMobile(false);
  };

  const isCollapsed = state === "collapsed";

  // Hide menus for features the user turned off in Settings > Preferences
  const hiddenHrefs = [
    !isInvestmentsEnabled(profile) && "/investments",
    !isSavingsEnabled(profile) && "/savings",
  ];
  const visibleNavItems = navItems.filter((item) => !hiddenHrefs.includes(item.href));

  return (
    <>
      {/* Header with Logo - NobleUI Style */}
      <SidebarHeader className="h-[60px] flex flex-row items-center justify-between px-4 border-b border-sidebar-border bg-sidebar">
        <Link
          href="/dashboard"
          className="flex items-center gap-2 transition-opacity hover:opacity-80"
          onClick={handleNavClick}
        >
          {isCollapsed ? (
            <span className="text-xl font-bold">
              <span className="text-primary">S</span>
            </span>
          ) : (
            <span className="text-xl font-bold">
              <span className="text-primary">Sahod</span>
              <span className="text-foreground">.io</span>
            </span>
          )}
        </Link>

        {/* Collapse Toggle - NobleUI double chevron style */}
        <button
          onClick={toggleSidebar}
          className={cn(
            "flex items-center justify-center h-7 w-7 rounded-md",
            "text-muted-foreground hover:text-primary hover:bg-primary/10",
            "transition-all duration-200",
            isCollapsed && "hidden md:flex"
          )}
        >
          {isCollapsed ? (
            <ChevronsRight className="h-4 w-4" />
          ) : (
            <ChevronsLeft className="h-4 w-4" />
          )}
        </button>
      </SidebarHeader>

      {/* Navigation Content - NobleUI Style */}
      <SidebarContent className="px-3 py-4">
        <SidebarGroup className="p-0">
          {/* Category Label - NobleUI uppercase style */}
          <SidebarGroupLabel className={cn(
            "text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/70 px-3 mb-3",
            isCollapsed && "sr-only"
          )}>
            Main
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="gap-1">
              {visibleNavItems.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <SidebarMenuItem key={item.href}>
                    {isCollapsed ? (
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <SidebarMenuButton
                            asChild
                            isActive={isActive}
                            className={cn(
                              "h-[42px] w-full flex items-center justify-center rounded-md transition-all duration-200",
                              "hover:bg-primary/10 hover:text-primary",
                              !isActive && "text-sidebar-foreground",
                              isActive && [
                                "bg-primary/10 text-primary",
                                "relative",
                                "before:absolute before:left-0 before:top-1/2 before:-translate-y-1/2",
                                "before:w-[3px] before:h-6 before:bg-primary before:rounded-r-full"
                              ]
                            )}
                          >
                            <Link href={item.href} onClick={handleNavClick}>
                              <item.icon className="size-5" />
                            </Link>
                          </SidebarMenuButton>
                        </TooltipTrigger>
                        <TooltipContent
                          side="right"
                          className="font-medium bg-foreground text-background"
                        >
                          {item.title}
                        </TooltipContent>
                      </Tooltip>
                    ) : (
                      <SidebarMenuButton
                        asChild
                        isActive={isActive}
                        className={cn(
                          "h-[42px] px-3 rounded-md transition-all duration-200",
                          "hover:bg-primary/10 hover:text-primary",
                          !isActive && "text-sidebar-foreground",
                          isActive && [
                            "bg-primary/10 text-primary font-medium",
                            "relative",
                            "before:absolute before:left-0 before:top-1/2 before:-translate-y-1/2",
                            "before:w-[3px] before:h-6 before:bg-primary before:rounded-r-full"
                          ]
                        )}
                      >
                        <Link href={item.href} onClick={handleNavClick} className="flex items-center gap-3">
                          <item.icon className="size-5 shrink-0" />
                          <span className="text-[13px]">{item.title}</span>
                        </Link>
                      </SidebarMenuButton>
                    )}
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      {/* Footer with User Profile - NobleUI Style */}
      <SidebarFooter className="border-t border-sidebar-border p-3 mt-auto">
        <SidebarMenu>
          <SidebarMenuItem>
            {mounted ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  {isCollapsed ? (
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <SidebarMenuButton
                          size="lg"
                          className="h-11 w-full flex items-center justify-center rounded-md hover:bg-primary/10 data-[state=open]:bg-primary/10"
                        >
                          <Avatar className="size-8 ring-2 ring-primary/20">
                            {profile?.avatar_url && (
                              <AvatarImage src={profile.avatar_url} alt={displayName} />
                            )}
                            <AvatarFallback className="bg-primary text-primary-foreground font-medium text-xs">
                              {initials}
                            </AvatarFallback>
                          </Avatar>
                        </SidebarMenuButton>
                      </TooltipTrigger>
                      <TooltipContent side="right" className="bg-foreground text-background">
                        {user.email}
                      </TooltipContent>
                    </Tooltip>
                  ) : (
                    <SidebarMenuButton
                      size="lg"
                      className="h-11 px-2 rounded-md hover:bg-primary/10 data-[state=open]:bg-primary/10"
                    >
                      <Avatar className="size-8 ring-2 ring-primary/20">
                        {profile?.avatar_url && (
                          <AvatarImage src={profile.avatar_url} alt={displayName} />
                        )}
                        <AvatarFallback className="bg-primary text-primary-foreground font-medium text-xs">
                          {initials}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex flex-col gap-0 leading-tight overflow-hidden ml-1">
                        <span className="text-xs text-muted-foreground">Account</span>
                        <span className="font-medium text-[13px] truncate text-sidebar-foreground">
                          {displayName}
                        </span>
                      </div>
                    </SidebarMenuButton>
                  )}
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  side="top"
                  align={isCollapsed ? "center" : "start"}
                  className="w-56 shadow-lg"
                >
                  <div className="px-3 py-2 border-b border-border">
                    <p className="font-medium text-sm truncate">{displayName}</p>
                    <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                  </div>
                  <div className="p-1">
                    <DropdownMenuItem asChild className="cursor-pointer">
                      <Link href="/settings" onClick={handleNavClick}>
                        <Settings className="mr-2 size-4" />
                        Settings
                      </Link>
                    </DropdownMenuItem>
                  </div>
                  <DropdownMenuSeparator />
                  <div className="p-1">
                    <DropdownMenuItem
                      onClick={() => logout()}
                      className="cursor-pointer text-destructive focus:text-destructive focus:bg-destructive/10"
                    >
                      <LogOut className="mr-2 size-4" />
                      Sign out
                    </DropdownMenuItem>
                  </div>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <SidebarMenuButton size="lg" className="h-11 px-2 rounded-md">
                <Avatar className="size-8 ring-2 ring-primary/20">
                  {profile?.avatar_url && (
                    <AvatarImage src={profile.avatar_url} alt={displayName} />
                  )}
                  <AvatarFallback className="bg-primary text-primary-foreground font-medium text-xs">
                    {initials}
                  </AvatarFallback>
                </Avatar>
                {!isCollapsed && (
                  <div className="flex flex-col gap-0 leading-tight overflow-hidden ml-1">
                    <span className="text-xs text-muted-foreground">Account</span>
                    <span className="font-medium text-[13px] truncate text-sidebar-foreground">
                      {displayName}
                    </span>
                  </div>
                )}
              </SidebarMenuButton>
            )}
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>

      {/* Rail for resize handle */}
      <SidebarRail />
    </>
  );
}

export function AppSidebar({ user, profile }: AppSidebarProps) {
  return (
    <Sidebar
      collapsible="icon"
      className="border-r border-sidebar-border bg-sidebar"
    >
      <SidebarNavContent user={user} profile={profile} />
    </Sidebar>
  );
}
