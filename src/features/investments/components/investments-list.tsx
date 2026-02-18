"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Plus, TrendingUp, TrendingDown, PieChart, Bell, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { ModernStatsCard } from "@/components/ui/modern-stats-card";
import { InvestmentForm } from "./investment-form";
import { InvestmentCard } from "./investment-card";
import { InvestmentReturnsChart } from "./investment-returns-chart";
import { InvestmentGrowthChart } from "./investment-growth-chart";
import { getParentInvestments } from "../actions/manage-investments";
import { exportInvestmentsToExcel } from "../utils/export-investments";
import type { Investment, InvestmentStats, Reminder, Category } from "@/types";

type LinkedReminder = Pick<Reminder, "id" | "title" | "reminder_date" | "status">;

interface InvestmentsListProps {
  investments: Investment[];
  stats: InvestmentStats;
  remindersMap?: Map<string, LinkedReminder[]>;
  categories?: Category[];
}

export function InvestmentsList({ investments, stats, remindersMap, categories = [] }: InvestmentsListProps) {
  const router = useRouter();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedInvestment, setSelectedInvestment] = useState<Investment | undefined>();
  const [parentInvestments, setParentInvestments] = useState<Investment[]>([]);

  // Fetch parent investments when dialog opens
  useEffect(() => {
    if (dialogOpen) {
      getParentInvestments().then(setParentInvestments);
    }
  }, [dialogOpen]);

  const handleEdit = (investment: Investment) => {
    setSelectedInvestment(investment);
    setDialogOpen(true);
  };

  const handleSuccess = () => {
    setDialogOpen(false);
    setSelectedInvestment(undefined);
  };

  const handleCancel = () => {
    setDialogOpen(false);
    setSelectedInvestment(undefined);
  };

  const handleViewReminders = (investment: Investment) => {
    router.push(`/reminders?investment=${investment.id}`);
  };

  const isPositiveReturn = stats.totalReturns >= 0;

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Stats Cards */}
      <div className="grid gap-2 sm:gap-4 grid-cols-2 lg:grid-cols-4">
        <ModernStatsCard
          title="Total Capital"
          value={`₱${stats.totalInvested.toLocaleString("en-PH", { minimumFractionDigits: 0 })}`}
          description="Amount invested"
          icon={PieChart}
        />
        <ModernStatsCard
          title="Total Payouts"
          value={`₱${stats.totalPayouts.toLocaleString("en-PH", { minimumFractionDigits: 0 })}`}
          description="Dividends & interest received"
          icon={TrendingUp}
        />
        <ModernStatsCard
          title="Net Profit"
          value={`${isPositiveReturn ? "+" : "-"}₱${Math.abs(stats.totalReturns).toLocaleString("en-PH", { minimumFractionDigits: 0 })}`}
          description={isPositiveReturn ? "Total earnings" : "Pending capital gains"}
          icon={isPositiveReturn ? TrendingUp : TrendingDown}
          trend={{
            value: stats.returnPercentage,
            isPositive: isPositiveReturn,
          }}
        />
        <ModernStatsCard
          title="Investments"
          value={investments.length.toString()}
          description="Active positions"
          icon={PieChart}
        />
      </div>

      {/* Charts Section */}
      {investments.length > 0 && (
        <div className="grid gap-3 sm:gap-4 lg:grid-cols-2">
          <InvestmentReturnsChart investments={investments} />
          <InvestmentGrowthChart investments={investments} />
        </div>
      )}

      {/* Investments List */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">All Investments</h2>
          <div className="flex items-center gap-2">
            {investments.length > 0 && (
              <p className="text-sm text-muted-foreground">
                {investments.length} {investments.length === 1 ? 'investment' : 'investments'}
              </p>
            )}
            {investments.length > 0 && (
              <Button size="sm" variant="outline" onClick={() => exportInvestmentsToExcel(investments)}>
                <Download className="size-4 mr-2" />
                Export
              </Button>
            )}
            <Button size="sm" onClick={() => setDialogOpen(true)}>
              <Plus className="size-4 mr-2" />
              Add Investment
            </Button>
          </div>
        </div>

        {investments.length === 0 ? (
          <div className="rounded-md border border-border bg-card shadow-card">
            <div className="text-center py-12">
              <div className="size-12 mx-auto rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                <PieChart className="size-6 text-primary" />
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">No investments yet</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Start tracking your investment portfolio
              </p>
              <Button onClick={() => setDialogOpen(true)}>
                <Plus className="size-4 mr-2" />
                Add Your First Investment
              </Button>
            </div>
          </div>
        ) : (
          <Accordion type="multiple" className="space-y-3">
            {investments.map((investment) => (
              <AccordionItem
                key={investment.id}
                value={investment.id}
                className="rounded-md border border-border bg-card shadow-card overflow-hidden"
              >
                <AccordionTrigger className="hover:no-underline px-3 sm:px-4 py-3 hover:bg-muted/50 transition-colors">
                  <div className="flex items-center justify-between w-full pr-2 sm:pr-4">
                    <div className="flex items-center gap-2 sm:gap-3 flex-1 min-w-0">
                      <div className="size-8 sm:size-10 shrink-0 rounded-lg bg-primary/10 flex items-center justify-center">
                        <TrendingUp className="size-4 sm:size-5 text-primary" />
                      </div>
                      <div className="text-left min-w-0">
                        <h3 className="font-semibold text-foreground text-sm sm:text-base truncate">{investment.name}</h3>
                        {investment.notes && (
                          <p className="text-xs sm:text-sm text-muted-foreground line-clamp-1">{investment.notes}</p>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 sm:gap-4 text-sm shrink-0">
                      {/* Reminder indicator in accordion header */}
                      {(() => {
                        const linkedReminders = remindersMap?.get(investment.id) || [];
                        const pendingCount = linkedReminders.filter((r) => r.status === "pending").length;
                        if (linkedReminders.length > 0 || investment.auto_create_reminder) {
                          return (
                            <Badge
                              variant="outline"
                              className={`text-xs ${
                                pendingCount > 0
                                  ? "bg-warning/10 text-warning border-warning/20"
                                  : "bg-success/10 text-success border-success/20"
                              }`}
                            >
                              <Bell className="size-3 mr-1" />
                              {linkedReminders.length > 0
                                ? pendingCount > 0
                                  ? `${pendingCount} Pending`
                                  : `${linkedReminders.length}`
                                : "Auto"}
                            </Badge>
                          );
                        }
                        return null;
                      })()}
                      <div className="text-right hidden sm:block">
                        <p className="text-xs text-muted-foreground">Amount</p>
                        <p className="font-semibold">₱{investment.amount.toLocaleString("en-PH", { minimumFractionDigits: 0 })}</p>
                      </div>
                      {investment.children && investment.children.length > 0 && (
                        <div className="text-right hidden sm:block">
                          <p className="text-xs text-muted-foreground">Returns</p>
                          <p className="font-semibold text-success">{investment.children.length} payments</p>
                        </div>
                      )}
                    </div>
                  </div>
                </AccordionTrigger>
                <AccordionContent className="px-3 sm:px-4 pb-4 border-t border-border">
                  <div className="space-y-4 pt-4">
                    {/* Parent Investment Details */}
                    <InvestmentCard
                      investment={investment}
                      linkedReminders={remindersMap?.get(investment.id) || []}
                      categories={categories}
                      onEdit={handleEdit}
                      onViewReminders={handleViewReminders}
                      isParent={true}
                    />

                    {/* Child Investments - Compact Table View */}
                    {investment.children && investment.children.length > 0 && (
                      <div className="space-y-3">
                        <div className="flex items-center gap-2 py-2">
                          <div className="h-px flex-1 bg-border" />
                          <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider px-3 py-1 bg-muted/50 rounded-full">
                            Related Returns ({investment.children.length})
                          </span>
                          <div className="h-px flex-1 bg-border" />
                        </div>
                        <div className="overflow-x-auto -mx-3 sm:mx-0 rounded-md border border-border">
                          <table className="w-full text-sm min-w-[500px]">
                            <thead className="bg-muted/40 border-b border-border">
                              <tr>
                                <th className="text-left p-2 sm:p-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Type</th>
                                <th className="text-left p-2 sm:p-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground hidden sm:table-cell">Description</th>
                                <th className="text-right p-2 sm:p-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Date</th>
                                <th className="text-right p-2 sm:p-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Amount</th>
                                <th className="text-right p-2 sm:p-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground w-[50px] sm:w-[60px]">Actions</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                              {investment.children.map((child) => {
                                const transactionDate = new Date(child.transaction_date);
                                const amount = Number(child.amount);
                                const transactionTypeLabels = {
                                  buy: "Buy",
                                  sell: "Sell",
                                  dividend: "Dividend",
                                  interest: "Interest",
                                };
                                const investmentTypeLabels = {
                                  stocks: "Stocks",
                                  crypto: "Crypto",
                                  real_estate: "Real Estate",
                                  bonds: "Bonds",
                                  mutual_funds: "Mutual Funds",
                                  business: "Business",
                                  profit_share_12m: "Profit-Share (12m)",
                                  profit_share_16m: "Profit-Share (16m)",
                                  other: "Other",
                                };

                                return (
                                  <tr key={child.id} className="hover:bg-muted/30 transition-colors">
                                    <td className="p-2 sm:p-3">
                                      <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2">
                                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-muted text-xs font-medium whitespace-nowrap">
                                          {investmentTypeLabels[child.investment_type]}
                                        </span>
                                        <span className="text-xs text-muted-foreground">
                                          {transactionTypeLabels[child.transaction_type]}
                                        </span>
                                      </div>
                                    </td>
                                    <td className="p-2 sm:p-3 text-muted-foreground max-w-xs truncate hidden sm:table-cell">
                                      {child.notes || "—"}
                                    </td>
                                    <td className="p-2 sm:p-3 text-right text-muted-foreground whitespace-nowrap text-xs sm:text-sm">
                                      {transactionDate.toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                                    </td>
                                    <td className="p-2 sm:p-3 text-right font-semibold text-success whitespace-nowrap text-xs sm:text-sm">
                                      +₱{amount.toLocaleString("en-PH", { minimumFractionDigits: 0 })}
                                    </td>
                                    <td className="p-2 sm:p-3">
                                      <div className="flex items-center justify-end">
                                        <button
                                          onClick={() => handleEdit(child)}
                                          className="p-1 sm:p-1.5 hover:bg-muted rounded-md transition-colors text-muted-foreground hover:text-foreground"
                                          title="Edit"
                                        >
                                          <svg className="size-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                          </svg>
                                        </button>
                                      </div>
                                    </td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}
                  </div>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        )}
      </div>

      {/* Add/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-3xl flex flex-col max-h-[calc(100vh-2rem)] overflow-hidden">
          <DialogHeader className="flex-shrink-0">
            <DialogTitle>
              {selectedInvestment ? "Edit Investment" : "Add Investment"}
            </DialogTitle>
            <DialogDescription>
              {selectedInvestment ? "Update your investment details below." : "Add a new investment to track your portfolio."}
            </DialogDescription>
          </DialogHeader>
          <div className="flex-1 overflow-y-auto pr-2 -mr-2">
            <InvestmentForm
              investment={selectedInvestment}
              parentInvestments={parentInvestments}
              onSuccess={handleSuccess}
              onCancel={handleCancel}
            />
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
