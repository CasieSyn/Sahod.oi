"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Bell, Calendar, Check, X, Trash2, Edit, Clock, Repeat, RotateCcw, TrendingUp, AlertCircle } from "lucide-react";
import { ModernCard, ModernCardContent } from "@/components/ui/modern-card";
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
  salary: "bg-emerald/10 text-emerald border-emerald/20",
  tax: "bg-amber-500/10 text-amber-500 border-amber-500/20",
  contribution: "bg-blue-500/10 text-blue-500 border-blue-500/20",
  bill: "bg-red-500/10 text-red-500 border-red-500/20",
  investment: "bg-cyan-500/10 text-cyan-500 border-cyan-500/20",
  custom: "bg-purple-500/10 text-purple-500 border-purple-500/20",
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
    <ModernCard
      className={`transition-all ${
        reminder.status === "completed"
          ? "opacity-60"
          : isOverdue
          ? "border-l-4 border-l-destructive"
          : "border-l-4 border-l-primary"
      }`}
    >
      <ModernCardContent className="p-4">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 space-y-2">
            {/* Header */}
            <div className="flex items-start gap-3">
              <div
                className={`rounded-lg p-2 ${
                  reminder.status === "completed"
                    ? "bg-muted"
                    : reminderTypeColors[reminder.reminder_type]
                }`}
              >
                <Bell className="size-4" />
              </div>
              <div className="flex-1">
                <h3
                  className={`font-semibold ${
                    reminder.status === "completed" ? "line-through text-muted-foreground" : ""
                  }`}
                >
                  {reminder.title}
                </h3>
                {reminder.description && (
                  <p className="text-sm text-muted-foreground mt-1">{reminder.description}</p>
                )}
              </div>
            </div>

            {/* Metadata */}
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="outline" className={reminderTypeColors[reminder.reminder_type] || reminderTypeColors.custom}>
                {reminderTypeLabels[reminder.reminder_type] || "Custom"}
              </Badge>

              {/* Investment link badge */}
              {linkedInvestment && (
                <Badge
                  variant="outline"
                  className="bg-cyan-500/10 text-cyan-500 border-cyan-500/20 cursor-pointer hover:bg-cyan-500/20"
                  onClick={() => onViewInvestment?.(linkedInvestment.id)}
                >
                  <TrendingUp className="size-3 mr-1" />
                  {linkedInvestment.name}
                </Badge>
              )}

              {/* Investment deleted warning */}
              {investmentDeleted && (
                <Badge variant="outline" className="bg-destructive/10 text-destructive border-destructive/20">
                  <AlertCircle className="size-3 mr-1" />
                  Investment deleted
                </Badge>
              )}

              <div className="flex items-center gap-1 text-sm text-muted-foreground">
                <Calendar className="size-3" />
                <span>{format(reminderDate, "MMM d, yyyy")}</span>
              </div>

              <div className="flex items-center gap-1 text-sm text-muted-foreground">
                <Clock className="size-3" />
                <span>{format(reminderDate, "h:mm a")}</span>
              </div>

              {reminder.is_recurring && reminder.recurrence_pattern && (
                <div className="flex items-center gap-1 text-sm text-muted-foreground">
                  <Repeat className="size-3" />
                  <span>{generateRecurrenceDescription(reminder.recurrence_pattern, reminder.recurrence_end_date)}</span>
                </div>
              )}

              {isOverdue && (
                <Badge variant="destructive" className="text-xs">
                  Overdue
                </Badge>
              )}

              {reminder.status === "completed" && (
                <Badge variant="outline" className="text-xs bg-emerald/10 text-emerald">
                  Completed
                </Badge>
              )}

              {reminder.status === "pending" && (
                <span className="text-xs text-muted-foreground">
                  {formatDistanceToNow(reminderDate, { addSuffix: true })}
                </span>
              )}
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-1">
            {reminder.status === "pending" && (
              <>
                <Button
                  size="icon"
                  variant="ghost"
                  className="size-8 text-emerald hover:text-emerald hover:bg-emerald/10"
                  onClick={() => setConfirmDialog({ type: "complete", status: "completed" })}
                  disabled={loading}
                  aria-label="Mark as completed"
                >
                  <Check className="size-4" />
                </Button>
                <Button
                  size="icon"
                  variant="ghost"
                  className="size-8"
                  onClick={() => onEdit?.(reminder)}
                  disabled={loading}
                  aria-label="Edit reminder"
                >
                  <Edit className="size-4" />
                </Button>
                <Button
                  size="icon"
                  variant="ghost"
                  className="size-8 text-muted-foreground hover:text-amber-500 hover:bg-amber-500/10"
                  onClick={() => setConfirmDialog({ type: "dismiss", status: "dismissed" })}
                  disabled={loading}
                  aria-label="Dismiss reminder"
                >
                  <X className="size-4" />
                </Button>
              </>
            )}
            {(reminder.status === "completed" || reminder.status === "dismissed") && (
              <Button
                size="icon"
                variant="ghost"
                className="size-8 text-primary hover:text-primary hover:bg-primary/10"
                onClick={() => setConfirmDialog({ type: "restore", status: "pending" })}
                disabled={loading}
                aria-label="Restore to pending"
              >
                <RotateCcw className="size-4" />
              </Button>
            )}
            <Button
              size="icon"
              variant="ghost"
              className="size-8 text-destructive hover:text-destructive hover:bg-destructive/10"
              onClick={() => setConfirmDialog({ type: "delete" })}
              disabled={loading}
              aria-label="Delete reminder"
            >
              <Trash2 className="size-4" />
            </Button>
          </div>
        </div>
      </ModernCardContent>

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
    </ModernCard>
  );
}
