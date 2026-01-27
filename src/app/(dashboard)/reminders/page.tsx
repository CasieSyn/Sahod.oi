import { Suspense } from "react";
import { RemindersList } from "@/features/reminders/components/reminders-list";
import { getRemindersWithInvestments } from "@/features/reminders/actions/manage-reminders";
import { getParentInvestments } from "@/features/investments/actions/manage-investments";

export const metadata = {
  title: "Reminders | Sahod.io",
  description: "Manage your salary and payroll reminders",
};

export default async function RemindersPage() {
  const [reminders, parentInvestments] = await Promise.all([
    getRemindersWithInvestments(),
    getParentInvestments(),
  ]);

  return (
    <div className="flex flex-col gap-4 p-4 sm:p-6 lg:p-10">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Reminders</h1>
          <p className="text-muted-foreground mt-1">
            Never miss important salary and payroll dates
          </p>
        </div>
      </div>

      <Suspense fallback={<div>Loading...</div>}>
        <RemindersList initialReminders={reminders} parentInvestments={parentInvestments} />
      </Suspense>
    </div>
  );
}
