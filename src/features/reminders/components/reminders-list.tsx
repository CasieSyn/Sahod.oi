"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, CalendarDays, CheckCircle, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ModernCard, ModernCardContent } from "@/components/ui/modern-card";
import { ReminderCard } from "./reminder-card";
import { ReminderForm } from "./reminder-form";
import type { Reminder, Investment, ReminderWithInvestment } from "@/types";

type ParentInvestment = Pick<Investment, "id" | "name" | "investment_type" | "amount">;

interface RemindersListProps {
  initialReminders: ReminderWithInvestment[];
  parentInvestments?: ParentInvestment[];
}

export function RemindersList({ initialReminders, parentInvestments = [] }: RemindersListProps) {
  const router = useRouter();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingReminder, setEditingReminder] = useState<Reminder | undefined>();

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
  const completedReminders = initialReminders.filter((r) => r.status === "completed");
  const dismissedReminders = initialReminders.filter((r) => r.status === "dismissed");

  return (
    <>
      <div className="flex justify-end mb-4">
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => setEditingReminder(undefined)}>
              <Plus className="size-4 mr-2" />
              New Reminder
            </Button>
          </DialogTrigger>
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
      </div>

      {initialReminders.length === 0 ? (
        <ModernCard>
          <ModernCardContent className="flex flex-col items-center justify-center py-12">
            <CalendarDays className="size-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No reminders yet</h3>
            <p className="text-sm text-muted-foreground text-center mb-6 max-w-md">
              Create your first reminder to keep track of important salary dates, tax deadlines, and government contributions.
            </p>
            <Button onClick={() => setIsDialogOpen(true)}>
              <Plus className="size-4 mr-2" />
              Create Your First Reminder
            </Button>
          </ModernCardContent>
        </ModernCard>
      ) : (
        <Tabs defaultValue="pending" className="w-full">
          <TabsList className="grid w-full grid-cols-3 max-w-md">
            <TabsTrigger value="pending">
              Upcoming ({pendingReminders.length})
            </TabsTrigger>
            <TabsTrigger value="completed">
              Completed ({completedReminders.length})
            </TabsTrigger>
            <TabsTrigger value="dismissed">
              Dismissed ({dismissedReminders.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="pending" className="space-y-4 mt-6">
            {pendingReminders.length === 0 ? (
              <ModernCard>
                <ModernCardContent className="flex flex-col items-center justify-center py-8">
                  <CalendarDays className="size-10 text-muted-foreground mb-3" />
                  <p className="text-sm text-muted-foreground">No upcoming reminders</p>
                </ModernCardContent>
              </ModernCard>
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

          <TabsContent value="completed" className="space-y-4 mt-6">
            {completedReminders.length === 0 ? (
              <ModernCard>
                <ModernCardContent className="flex flex-col items-center justify-center py-8">
                  <CheckCircle className="size-10 text-muted-foreground mb-3" />
                  <p className="text-sm text-muted-foreground">No completed reminders</p>
                </ModernCardContent>
              </ModernCard>
            ) : (
              completedReminders.map((reminder) => (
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

          <TabsContent value="dismissed" className="space-y-4 mt-6">
            {dismissedReminders.length === 0 ? (
              <ModernCard>
                <ModernCardContent className="flex flex-col items-center justify-center py-8">
                  <XCircle className="size-10 text-muted-foreground mb-3" />
                  <p className="text-sm text-muted-foreground">No dismissed reminders</p>
                </ModernCardContent>
              </ModernCard>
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
      )}
    </>
  );
}
