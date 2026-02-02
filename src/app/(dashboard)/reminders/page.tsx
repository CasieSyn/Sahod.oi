import { Suspense } from "react";
import { Header } from "@/components/layout/header";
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
    <div className="flex-1 bg-background">
      <Header title="Reminders" />
      <div className="flex-1 space-y-4 sm:space-y-6 p-4 sm:p-6 lg:p-8">
        <Suspense fallback={<div>Loading...</div>}>
          <RemindersList initialReminders={reminders} parentInvestments={parentInvestments} />
        </Suspense>
      </div>
    </div>
  );
}
