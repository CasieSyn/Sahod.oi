"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { RefreshCw } from "lucide-react";
import { syncLinkedDates } from "../actions/sync-linked-dates";

export function SyncDatesButton() {
  const [isPending, startTransition] = useTransition();
  const [message, setMessage] = useState<string | null>(null);

  const handleSync = () => {
    startTransition(async () => {
      const result = await syncLinkedDates();
      if (result.success) {
        setMessage(result.message || "Sync complete");
        setTimeout(() => setMessage(null), 3000);
      } else {
        setMessage(result.error || "Sync failed");
        setTimeout(() => setMessage(null), 3000);
      }
    });
  };

  return (
    <div className="flex items-center gap-2">
      <Button
        variant="outline"
        size="sm"
        onClick={handleSync}
        disabled={isPending}
        className="gap-1.5"
      >
        <RefreshCw className={`size-3 ${isPending ? "animate-spin" : ""}`} />
        Sync Linked Dates
      </Button>
      {message && (
        <span className="text-sm text-muted-foreground">{message}</span>
      )}
    </div>
  );
}
