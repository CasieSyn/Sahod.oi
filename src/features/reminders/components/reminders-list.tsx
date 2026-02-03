"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, CalendarDays, CheckCircle, XCircle, Bell } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ReminderCard } from "./reminder-card";
import { ReminderForm } from "./reminder-form";
import type { Reminder, Investment, ReminderWithInvestment } from "@/types";

const DISPLAY_LIMITS = [10, 30, 60] as const;
type DisplayLimit = typeof DISPLAY_LIMITS[number];

type ParentInvestment = Pick<Investment, "id" | "name" | "investment_type" | "amount">;

interface RemindersListProps {
  initialReminders: ReminderWithInvestment[];
  parentInvestments?: ParentInvestment[];
}

export function RemindersList({ initialReminders, parentInvestments = [] }: RemindersListProps) {
  const router = useRouter();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingReminder, setEditingReminder] = useState<Reminder | undefined>();
  const [completedDisplayLimit, setCompletedDisplayLimit] = useState<DisplayLimit>(10);

  const handleEditReminder = (reminder: Reminder) => {
    setEditingReminder(reminder);
    setIsDialogOpen(true);
  };

  const handleDialogClose = () => {
    setIsDialogOpen(false);
    setEditingReminder(undefined);
  };

  const handleViewInvestment = (investmentId: string) => {
    router.push(`/investments?highlight=${investmentId}`);
  };

  const pendingReminders = initialReminders.filter((r) => r.status === "pending");

  // Sort completed reminders by updated_at (latest first) and apply display limit
  const allCompletedReminders = initialReminders
    .filter((r) => r.status === "completed")
    .sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime());
  const completedReminders = allCompletedReminders.slice(0, completedDisplayLimit);

  const dismissedReminders = initialReminders.filter((r) => r.status === "dismissed");

  return (
    <>
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold text-foreground">Reminders</h2>
          <p className="text-sm text-muted-foreground mt-0.5">
            Never miss important salary and payroll dates
          </p>
        </div>
        <Button onClick={() => { setEditingReminder(undefined); setIsDialogOpen(true); }}>
          <Plus className="size-4 mr-2" />
          New Reminder
        </Button>
      </div>

      {/* Stats Summary */}
      <div className="grid gap-3 sm:gap-4 grid-cols-3">
        <div className="rounded-md border border-border bg-card shadow-card p-2.5 sm:p-4">
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="size-8 sm:size-10 rounded-lg bg-warning/10 flex items-center justify-center shrink-0">
              <Bell className="size-4 sm:size-5 text-warning" />
            </div>
            <div className="min-w-0">
              <p className="text-lg sm:text-2xl font-bold text-foreground">{pendingReminders.length}</p>
              <p className="text-[10px] sm:text-xs text-muted-foreground truncate">Upcoming</p>
            </div>
          </div>
        </div>
        <div className="rounded-md border border-border bg-card shadow-card p-2.5 sm:p-4">
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="size-8 sm:size-10 rounded-lg bg-success/10 flex items-center justify-center shrink-0">
              <CheckCircle className="size-4 sm:size-5 text-success" />
            </div>
            <div className="min-w-0">
              <p className="text-lg sm:text-2xl font-bold text-foreground">{completedReminders.length}</p>
              <p className="text-[10px] sm:text-xs text-muted-foreground truncate">Completed</p>
            </div>
          </div>
        </div>
        <div className="rounded-md border border-border bg-card shadow-card p-2.5 sm:p-4">
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="size-8 sm:size-10 rounded-lg bg-muted flex items-center justify-center shrink-0">
              <XCircle className="size-4 sm:size-5 text-muted-foreground" />
            </div>
            <div className="min-w-0">
              <p className="text-lg sm:text-2xl font-bold text-foreground">{dismissedReminders.length}</p>
              <p className="text-[10px] sm:text-xs text-muted-foreground truncate">Dismissed</p>
            </div>
          </div>
        </div>
      </div>

      {/* Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingReminder ? "Edit Reminder" : "Create New Reminder"}
            </DialogTitle>
            <DialogDescription>
              {editingReminder
                ? "Update your reminder details"
                : "Set up a new reminder for important dates"}
            </DialogDescription>
          </DialogHeader>
          <ReminderForm
            reminder={editingReminder}
            investments={parentInvestments}
            onSuccess={handleDialogClose}
            onCancel={handleDialogClose}
          />
        </DialogContent>
      </Dialog>

      {initialReminders.length === 0 ? (
        <div className="rounded-md border border-border bg-card shadow-card">
          <div className="flex flex-col items-center justify-center py-12">
            <div className="size-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
              <CalendarDays className="size-6 text-primary" />
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-2">No reminders yet</h3>
            <p className="text-sm text-muted-foreground text-center mb-6 max-w-md">
              Create your first reminder to keep track of important salary dates, tax deadlines, and government contributions.
            </p>
            <Button onClick={() => setIsDialogOpen(true)}>
              <Plus className="size-4 mr-2" />
              Create Your First Reminder
            </Button>
          </div>
        </div>
      ) : (
        <div className="rounded-md border border-border bg-card shadow-card overflow-hidden">
          <Tabs defaultValue="pending" className="w-full">
            <div className="border-b border-border bg-muted/40 px-2 sm:px-4 overflow-x-auto">
              <TabsList className="h-10 sm:h-12 bg-transparent p-0 gap-1 sm:gap-4 w-max sm:w-auto">
                <TabsTrigger
                  value="pending"
                  className="relative h-10 sm:h-12 rounded-none border-b-2 border-transparent bg-transparent px-2 sm:px-0 pb-2 sm:pb-3 pt-2 sm:pt-3 font-medium text-xs sm:text-sm text-muted-foreground data-[state=active]:border-primary data-[state=active]:text-foreground data-[state=active]:shadow-none whitespace-nowrap"
                >
                  Upcoming
                  {pendingReminders.length > 0 && (
                    <Badge variant="secondary" className="ml-1 sm:ml-2 h-4 sm:h-5 px-1 sm:px-1.5 text-[10px] sm:text-xs">
                      {pendingReminders.length}
                    </Badge>
                  )}
                </TabsTrigger>
                <TabsTrigger
                  value="completed"
                  className="relative h-10 sm:h-12 rounded-none border-b-2 border-transparent bg-transparent px-2 sm:px-0 pb-2 sm:pb-3 pt-2 sm:pt-3 font-medium text-xs sm:text-sm text-muted-foreground data-[state=active]:border-primary data-[state=active]:text-foreground data-[state=active]:shadow-none whitespace-nowrap"
                >
                  Completed
                  {completedReminders.length > 0 && (
                    <Badge variant="secondary" className="ml-1 sm:ml-2 h-4 sm:h-5 px-1 sm:px-1.5 text-[10px] sm:text-xs">
                      {completedReminders.length}
                    </Badge>
                  )}
                </TabsTrigger>
                <TabsTrigger
                  value="dismissed"
                  className="relative h-10 sm:h-12 rounded-none border-b-2 border-transparent bg-transparent px-2 sm:px-0 pb-2 sm:pb-3 pt-2 sm:pt-3 font-medium text-xs sm:text-sm text-muted-foreground data-[state=active]:border-primary data-[state=active]:text-foreground data-[state=active]:shadow-none whitespace-nowrap"
                >
                  Dismissed
                  {dismissedReminders.length > 0 && (
                    <Badge variant="secondary" className="ml-1 sm:ml-2 h-4 sm:h-5 px-1 sm:px-1.5 text-[10px] sm:text-xs">
                      {dismissedReminders.length}
                    </Badge>
                  )}
                </TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value="pending" className="p-3 sm:p-4 space-y-3 mt-0">
              {pendingReminders.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-8">
                  <div className="size-10 rounded-lg bg-muted flex items-center justify-center mb-3">
                    <CalendarDays className="size-5 text-muted-foreground" />
                  </div>
                  <p className="text-sm text-muted-foreground">No upcoming reminders</p>
                </div>
              ) : (
                pendingReminders.map((reminder) => (
                  <ReminderCard
                    key={reminder.id}
                    reminder={reminder}
                    linkedInvestment={reminder.investment}
                    onEdit={handleEditReminder}
                    onViewInvestment={handleViewInvestment}
                  />
                ))
              )}
            </TabsContent>

            <TabsContent value="completed" className="p-3 sm:p-4 space-y-3 mt-0">
              {allCompletedReminders.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-8">
                  <div className="size-10 rounded-lg bg-muted flex items-center justify-center mb-3">
                    <CheckCircle className="size-5 text-muted-foreground" />
                  </div>
                  <p className="text-sm text-muted-foreground">No completed reminders</p>
                </div>
              ) : (
                <>
                  {/* Display Range Selector */}
                  <div className="flex items-center justify-between pb-2 border-b border-border">
                    <p className="text-xs sm:text-sm text-muted-foreground">
                      Showing {completedReminders.length} of {allCompletedReminders.length}
                    </p>
                    <div className="flex items-center gap-2">
                      <span className="text-xs sm:text-sm text-muted-foreground">Show:</span>
                      <Select
                        value={completedDisplayLimit.toString()}
                        onValueChange={(value) => setCompletedDisplayLimit(Number(value) as DisplayLimit)}
                      >
                        <SelectTrigger className="w-[70px] h-8 text-xs sm:text-sm">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {DISPLAY_LIMITS.map((limit) => (
                            <SelectItem key={limit} value={limit.toString()}>
                              {limit}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  {/* Reminder Cards */}
                  {completedReminders.map((reminder) => (
                    <ReminderCard
                      key={reminder.id}
                      reminder={reminder}
                      linkedInvestment={reminder.investment}
                      onEdit={handleEditReminder}
                      onViewInvestment={handleViewInvestment}
                    />
                  ))}
                  {/* Show more indicator */}
                  {allCompletedReminders.length > completedDisplayLimit && (
                    <p className="text-xs text-center text-muted-foreground pt-2">
                      {allCompletedReminders.length - completedDisplayLimit} more completed reminders
                    </p>
                  )}
                </>
              )}
            </TabsContent>

            <TabsContent value="dismissed" className="p-3 sm:p-4 space-y-3 mt-0">
              {dismissedReminders.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-8">
                  <div className="size-10 rounded-lg bg-muted flex items-center justify-center mb-3">
                    <XCircle className="size-5 text-muted-foreground" />
                  </div>
                  <p className="text-sm text-muted-foreground">No dismissed reminders</p>
                </div>
              ) : (
                dismissedReminders.map((reminder) => (
                  <ReminderCard
                    key={reminder.id}
                    reminder={reminder}
                    linkedInvestment={reminder.investment}
                    onEdit={handleEditReminder}
                    onViewInvestment={handleViewInvestment}
                  />
                ))
              )}
            </TabsContent>
          </Tabs>
        </div>
      )}
    </>
  );
}
