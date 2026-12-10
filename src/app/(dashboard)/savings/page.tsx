import { redirect } from "next/navigation";
import { Header } from "@/components/layout/header";
import { SavingsCardsSection } from "@/features/budget/components/savings-cards-section";
import { SavingsHistory } from "@/features/savings/components/savings-history";
import { getSavingsCards } from "@/features/budget/actions/manage-savings-cards";
import { getSavingsTransactions } from "@/features/savings/actions/manage-savings-transactions";
import { createClient } from "@/lib/supabase/server";
import { getSavingsEnabled } from "@/lib/feature-settings";

export const metadata = {
  title: "Savings | Sahod.io",
  description: "Track your savings goals, deposits and withdrawals",
};

export default async function SavingsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  // Feature turned off in Settings: the page is not available
  if (!(await getSavingsEnabled(supabase, user.id))) {
    redirect("/dashboard");
  }

  const [cards, { transactions, setupNeeded }] = await Promise.all([
    getSavingsCards(),
    getSavingsTransactions(),
  ]);

  return (
    <div className="flex-1 bg-background">
      <Header title="Savings" />
      <div className="flex-1 space-y-6 p-4 sm:p-6 lg:p-8">
        <div>
          <h2 className="text-xl font-semibold text-foreground">Savings</h2>
          <p className="text-sm text-muted-foreground mt-0.5">
            Set savings goals and log every deposit and withdrawal
          </p>
        </div>

        {setupNeeded && (
          <div
            role="status"
            className="rounded-md border border-warning/40 bg-warning/10 p-4 text-sm text-foreground"
          >
            <p className="font-medium">Savings history isn&apos;t set up yet</p>
            <p className="text-muted-foreground mt-0.5">
              Deposits and withdrawals need a database update. Run{" "}
              <code className="font-mono text-xs">
                supabase/migrations/add-savings-transactions.sql
              </code>{" "}
              in the Supabase SQL editor, then reload this page.
            </p>
          </div>
        )}

        <SavingsCardsSection cards={cards} />
        {!setupNeeded && <SavingsHistory cards={cards} transactions={transactions} />}
      </div>
    </div>
  );
}
