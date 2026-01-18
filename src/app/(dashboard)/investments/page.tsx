import { Header } from "@/components/layout/header";
import { getInvestments, getInvestmentStats } from "@/features/investments/actions/manage-investments";
import { InvestmentsList } from "@/features/investments/components/investments-list";

export default async function InvestmentsPage() {
  const [investments, stats] = await Promise.all([
    getInvestments(),
    getInvestmentStats(),
  ]);

  return (
    <div className="flex-1 bg-gradient-to-br from-emerald-light/20 via-background to-navy-light/20">
      <Header title="Investments" />
      <div className="flex-1 space-y-6 p-6 lg:p-10">
        <InvestmentsList investments={investments} stats={stats} />
      </div>
    </div>
  );
}
