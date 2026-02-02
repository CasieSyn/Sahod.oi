"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Bell, Calendar, Check, X, Trash2, Edit, Clock, Repeat, RotateCcw, TrendingUp, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { Reminder, Investment } from "@/types";
import { updateReminderStatus, deleteReminder } from "../actions/manage-reminders";
import { formatDistanceToNow, isPast, format } from "date-fns";
import { generateRecurrenceDescription } from "../utils/recurrence";

type LinkedInvestment = Pick<Investment, "id" | "name" | "investment_type" | "amount">;

interface ReminderCardProps {
  reminder: Reminder;
  linkedInvestment?: LinkedInvestment;
  onEdit?: (reminder: Reminder) => void;
  onViewInvestment?: (investmentId: string) => void;
}

const reminderTypeColors: Record<string, string> = {
  salary: "bg-success/10 text-success border-success/20",
  tax: "bg-warning/10 text-warning border-warning/20",
  contribution: "bg-info/10 text-info border-info/20",
  bill: "bg-danger/10 text-danger border-danger/20",
  investment: "bg-primary/10 text-primary border-primary/20",
  custom: "bg-secondary/10 text-secondary-foreground border-secondary/20",
};

const reminderTypeLabels: Record<string, string> = {
  salary: "Salary",
  tax: "Tax",
  contribution: "Contribution",
  bill: "Bill",
  investment: "Investment",
  custom: "Custom",
};

type ConfirmAction = {
  type: "complete" | "dismiss" | "restore" | "delete";
  status?: "pending" | "completed" | "dismissed";
};

export function ReminderCard({ reminder, linkedInvestment, onEdit, onViewInvestment }: ReminderCardProps) {
  const [loading, setLoading] = useState(false);
  const [confirmDialog, setConfirmDialog] = useState<ConfirmAction | null>(null);
  const reminderDate = new Date(reminder.reminder_date);
  const isOverdue = isPast(reminderDate) && reminder.status === "pending";

  // Check if investment was deleted (has investment_id but no linked data)
  const investmentDeleted = reminder.investment_id && !linkedInvestment;

  const handleStatusChange = async (status: "pending" | "completed" | "dismissed") => {
    setLoading(true);
    const result = await updateReminderStatus(reminder.id, status);
    setLoading(false);
    setConfirmDialog(null);

    if (result.error) {
      toast.error(result.error);
    } else {
      const messages = {
        completed: "Reminder marked as completed",
        dismissed: "Reminder dismissed",
        pending: "Reminder restored",
      };
      toast.success(messages[status]);
    }
  };

  const handleDelete = async () => {
    setLoading(true);
    const result = await deleteReminder(reminder.id);
    setLoading(false);
    setConfirmDialog(null);

    if (result.error) {
      toast.error(result.error);
    } else {
      toast.success("Reminder deleted");
    }
  };

  const getDialogContent = () => {
    if (!confirmDialog) return { title: "", description: "" };

    switch (confirmDialog.type) {
      case "complete":
        return {
          title: "Mark as Completed",
          description: reminder.is_recurring
            ? "Mark this reminder as completed? This will create the next occurrence based on your recurrence pattern."
            : "Are you sure you want to mark this reminder as completed?",
        };
      case "dismiss":
        return {
          title: "Dismiss Reminder",
          description: "Are you sure you want to dismiss this reminder? You can restore it later from the Dismissed tab.",
        };
      case "restore":
        return {
          title: "Restore Reminder",
          description: "Are you sure you want to restore this reminder to pending status?",
        };
      case "delete":
        return {
          title: "Delete Reminder",
          description: "Are you sure you want to permanently delete this reminder? This action cannot be undone.",
        };
    }
  };

  const dialogContent = getDialogContent();

  return (
    <>
      <div
        className={`rounded-md border bg-background transition-all hover:bg-muted/30 ${
          reminder.status === "completed"
            ? "opacity-60 border-border"
            : isOverdue
            ? "border-l-4 border-l-danger border-t-border border-r-border border-b-border"
            : "border-l-4 border-l-primary border-t-border border-r-border border-b-border"
        }`}
      >
        <div className="p-3 sm:p-4 space-y-3">
          {/* Header Row */}
          <div className="flex items-start justify-between gap-2 sm:gap-4">
            <div className="flex items-start gap-2 sm:gap-3 flex-1 min-w-0">
              <div
                className={`size-8 sm:size-10 rounded-lg flex items-center justify-center shrink-0 ${
                  reminder.status === "completed"
                    ? "bg-muted"
                    : reminderTypeColors[reminder.reminder_type]?.split(" ")[0] || "bg-muted"
                }`}
              >
                <Bell className={`size-4 sm:size-5 ${
                  reminder.status === "completed"
                    ? "text-muted-foreground"
                    : reminderTypeColors[reminder.reminder_type]?.split(" ")[1] || "text-muted-foreground"
                }`} />
              </div>
              <div className="flex-1 min-w-0">
                <h3
                  className={`font-semibold text-sm sm:text-base text-foreground ${
                    reminder.status === "completed" ? "line-through text-muted-foreground" : ""
                  }`}
                >
                  {reminder.title}
                </h3>
                {reminder.description && (
                  <p className="text-xs sm:text-sm text-muted-foreground mt-0.5 line-clamp-2">{reminder.description}</p>
                )}
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-0.5 sm:gap-1 shrink-0">
              {reminder.status === "pending" && (
                <>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="size-7 sm:size-8 text-success hover:text-success hover:bg-success/10"
                    onClick={() => setConfirmDialog({ type: "complete", status: "completed" })}
                    disabled={loading}
                    aria-label="Mark as completed"
                  >
                    <Check className="size-3.5 sm:size-4" />
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="size-7 sm:size-8 text-muted-foreground hover:text-foreground hover:bg-muted"
                    onClick={() => onEdit?.(reminder)}
                    disabled={loading}
                    aria-label="Edit reminder"
                  >
                    <Edit className="size-3.5 sm:size-4" />
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="size-7 sm:size-8 text-muted-foreground hover:text-warning hover:bg-warning/10"
                    onClick={() => setConfirmDialog({ type: "dismiss", status: "dismissed" })}
                    disabled={loading}
                    aria-label="Dismiss reminder"
                  >
                    <X className="size-3.5 sm:size-4" />
                  </Button>
                </>
              )}
              {(reminder.status === "completed" || reminder.status === "dismissed") && (
                <Button
                  size="icon"
                  variant="ghost"
                  className="size-7 sm:size-8 text-primary hover:text-primary hover:bg-primary/10"
                  onClick={() => setConfirmDialog({ type: "restore", status: "pending" })}
                  disabled={loading}
                  aria-label="Restore to pending"
                >
                  <RotateCcw className="size-3.5 sm:size-4" />
                </Button>
              )}
              <Button
                size="icon"
                variant="ghost"
                className="size-7 sm:size-8 text-muted-foreground hover:text-danger hover:bg-danger/10"
                onClick={() => setConfirmDialog({ type: "delete" })}
                disabled={loading}
                aria-label="Delete reminder"
              >
                <Trash2 className="size-3.5 sm:size-4" />
              </Button>
            </div>
          </div>

          {/* Metadata - Full Width */}
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 pt-2 border-t border-border">
            <Badge variant="outline" className={`text-[10px] sm:text-xs ${reminderTypeColors[reminder.reminder_type] || reminderTypeColors.custom}`}>
              {reminderTypeLabels[reminder.reminder_type] || "Custom"}
            </Badge>

            {/* Investment link badge */}
            {linkedInvestment && (
              <Badge
                variant="outline"
                className="text-[10px] sm:text-xs bg-primary/10 text-primary border-primary/20 cursor-pointer hover:bg-primary/20 transition-colors"
                onClick={() => onViewInvestment?.(linkedInvestment.id)}
              >
                <TrendingUp className="size-3 mr-1 shrink-0" />
                <span className="truncate max-w-[200px]">{linkedInvestment.name}</span>
              </Badge>
            )}

            {/* Investment deleted warning */}
            {investmentDeleted && (
              <Badge variant="outline" className="text-[10px] sm:text-xs bg-danger/10 text-danger border-danger/20">
                <AlertCircle className="size-3 mr-1" />
                Deleted
              </Badge>
            )}

            <div className="flex items-center gap-1 sm:gap-1.5 text-[10px] sm:text-xs text-muted-foreground">
              <Calendar className="size-3 sm:size-3.5" />
              <span>{format(reminderDate, "MMM d, yyyy")}</span>
            </div>

            <div className="flex items-center gap-1 sm:gap-1.5 text-[10px] sm:text-xs text-muted-foreground">
              <Clock className="size-3 sm:size-3.5" />
              <span>{format(reminderDate, "h:mm a")}</span>
            </div>

            {reminder.is_recurring && reminder.recurrence_pattern && (
              <div className="flex items-center gap-1 sm:gap-1.5 text-[10px] sm:text-xs text-muted-foreground">
                <Repeat className="size-3 sm:size-3.5 shrink-0" />
                <span>{generateRecurrenceDescription(reminder.recurrence_pattern, reminder.recurrence_end_date)}</span>
              </div>
            )}

            {isOverdue && (
              <Badge variant="destructive" className="text-[10px] sm:text-xs font-medium">
                Overdue
              </Badge>
            )}

            {reminder.status === "completed" && (
              <Badge variant="outline" className="text-[10px] sm:text-xs bg-success/10 text-success border-success/20">
                Completed
              </Badge>
            )}

            {reminder.status === "pending" && !isOverdue && (
              <span className="text-[10px] sm:text-xs text-muted-foreground whitespace-nowrap">
                {formatDistanceToNow(reminderDate, { addSuffix: true })}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Confirmation Dialog */}
      <Dialog open={!!confirmDialog} onOpenChange={(open) => !open && setConfirmDialog(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{dialogContent.title}</DialogTitle>
            <DialogDescription>{dialogContent.description}</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setConfirmDialog(null)}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button
              variant={confirmDialog?.type === "delete" ? "destructive" : "default"}
              onClick={() => {
                if (confirmDialog?.type === "delete") {
                  handleDelete();
                } else if (confirmDialog?.status) {
                  handleStatusChange(confirmDialog.status);
                }
              }}
              disabled={loading}
            >
              {loading ? "Processing..." : "Confirm"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
