"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Bell } from "lucide-react";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { getUpcomingRemindersCount } from "@/features/reminders/actions/manage-reminders";

interface HeaderProps {
  title?: string;
}

export function Header({ title }: HeaderProps) {
  const [remindersCount, setRemindersCount] = useState(0);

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
    <header className="flex h-16 shrink-0 items-center gap-2 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 px-4">
      <SidebarTrigger className="-ml-1" />
      <Separator orientation="vertical" className="mr-2 h-4" />
      {title && <h1 className="text-lg font-semibold tracking-tight">{title}</h1>}

      <div className="flex-1" />

      {/* Notifications Bell */}
      <Link href="/reminders">
        <Button variant="ghost" size="icon" className="relative">
          <Bell className="size-5" />
          {remindersCount > 0 && (
            <Badge
              variant="destructive"
              className="absolute -top-1 -right-1 size-5 flex items-center justify-center p-0 text-xs"
            >
              {remindersCount > 9 ? "9+" : remindersCount}
            </Badge>
          )}
          <span className="sr-only">View reminders ({remindersCount})</span>
        </Button>
      </Link>
    </header>
  );
}
