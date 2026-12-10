import { Suspense } from "react";
import { Header } from "@/components/layout/header";
import { RemindersList } from "@/features/reminders/components/reminders-list";
import { getRemindersWithInvestments } from "@/features/reminders/actions/manage-reminders";
import { getParentInvestments } from "@/features/investments/actions/manage-investments";
import { createClient } from "@/lib/supabase/server";
import { getInvestmentsEnabled } from "@/lib/feature-settings";

export const metadata = {
  title: "Reminders | Sahod.io",
  description: "Manage your salary and payroll reminders",
};

export default async function RemindersPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const investmentsEnabled = user
    ? await getInvestmentsEnabled(supabase, user.id)
    : true;

  const [allReminders, parentInvestments] = await Promise.all([
    getRemindersWithInvestments(),
    // Investments turned off in Settings: nothing to link a reminder to
    investmentsEnabled ? getParentInvestments() : Promise.resolve([]),
  ]);

  // ...and reminders that belong to an investment are hidden
  const reminders = investmentsEnabled
    ? allReminders
    : allReminders.filter(
        (reminder) =>
          !reminder.investment_id && reminder.reminder_type !== "investment"
      );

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
