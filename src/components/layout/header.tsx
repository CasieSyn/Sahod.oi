"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, Search, Menu, ChevronRight } from "lucide-react";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { getUpcomingRemindersCount } from "@/features/reminders/actions/manage-reminders";
import { cn } from "@/lib/utils";

interface HeaderProps {
  title?: string;
}

// Map routes to display names for breadcrumb
const routeNames: Record<string, string> = {
  "/dashboard": "Dashboard",
  "/records": "Records",
  "/investments": "Investments",
  "/savings": "Savings",
  "/budget": "Budget",
  "/categories": "Categories",
  "/reminders": "Reminders",
  "/settings": "Settings",
};

export function Header({ title }: HeaderProps) {
  const [remindersCount, setRemindersCount] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const pathname = usePathname();

  // Get current page name from pathname
  const currentPage = title || routeNames[pathname] || "Dashboard";

  useEffect(() => {
    const fetchCount = async () => {
      const count = await getUpcomingRemindersCount();
      setRemindersCount(count);
    };

    fetchCount();

    // Refresh count every 5 minutes
    const interval = setInterval(fetchCount, 5 * 60 * 1000);

    return () => clearInterval(interval);
  }, []);

  return (
    <header className="sticky top-0 z-50 flex h-[60px] shrink-0 items-center border-b border-border bg-card px-4 lg:px-6">
      {/* Mobile Menu Trigger */}
      <SidebarTrigger className="md:hidden mr-3">
        <Menu className="h-5 w-5" />
      </SidebarTrigger>

      {/* Breadcrumb - NobleUI Style */}
      <div className="flex items-center gap-2 mr-auto">
        <nav className="flex items-center text-sm">
          <Link
            href="/dashboard"
            className="text-muted-foreground hover:text-primary transition-colors"
          >
            Home
          </Link>
          <ChevronRight className="h-4 w-4 mx-1.5 text-muted-foreground/50" />
          <span className="font-medium text-foreground">{currentPage}</span>
        </nav>
      </div>

      {/* Search Input - NobleUI Style */}
      <div className="hidden md:flex items-center mr-4">
        <div className="relative">
          <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
            <Search className="h-4 w-4 text-muted-foreground" />
          </div>
          <Input
            type="search"
            placeholder="Search..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className={cn(
              "pl-9 h-9 w-[220px] bg-background",
              "border-border text-sm placeholder:text-muted-foreground",
              "focus:border-primary focus:ring-1 focus:ring-primary/20",
              "transition-all duration-200"
            )}
          />
        </div>
      </div>

      {/* Right Side Actions */}
      <div className="flex items-center gap-1">
        {/* Mobile Search Button */}
        <Button
          variant="ghost"
          size="icon"
          className="md:hidden h-9 w-9 text-muted-foreground hover:text-primary hover:bg-primary/10"
        >
          <Search className="h-5 w-5" />
          <span className="sr-only">Search</span>
        </Button>

        {/* Notifications Bell - NobleUI Style */}
        <Link href="/reminders">
          <Button
            variant="ghost"
            size="icon"
            className="relative h-9 w-9 text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors"
          >
            <Bell className="h-5 w-5" />
            {remindersCount > 0 && (
              <>
                {/* Notification Badge */}
                <Badge
                  variant="destructive"
                  className={cn(
                    "absolute -top-0.5 -right-0.5 h-[18px] min-w-[18px] flex items-center justify-center",
                    "px-1 text-[10px] font-semibold rounded-full",
                    "bg-danger text-white border-2 border-card"
                  )}
                >
                  {remindersCount > 9 ? "9+" : remindersCount}
                </Badge>
                {/* Pulse Animation */}
                <span className="absolute -top-0.5 -right-0.5 h-[18px] w-[18px] rounded-full bg-danger/40 animate-ping" />
              </>
            )}
            <span className="sr-only">View reminders ({remindersCount})</span>
          </Button>
        </Link>
      </div>
    </header>
  );
}
