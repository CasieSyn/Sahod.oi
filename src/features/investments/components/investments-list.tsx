"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Plus, TrendingUp, TrendingDown, PieChart, Bell } from "lucide-react";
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
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Investments</h1>
          <p className="text-muted-foreground">
            Track your investment portfolio and returns
          </p>
        </div>
        <Button onClick={() => setDialogOpen(true)}>
          <Plus className="size-4 mr-2" />
          Add Investment
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <ModernStatsCard
          title="Total Invested"
          value={`₱${stats.totalInvested.toLocaleString("en-PH", { minimumFractionDigits: 2 })}`}
          description="Capital deployed"
          icon={PieChart}
        />
        <ModernStatsCard
          title="Current Value"
          value={`₱${stats.currentValue.toLocaleString("en-PH", { minimumFractionDigits: 2 })}`}
          description="Portfolio value"
          icon={TrendingUp}
        />
        <ModernStatsCard
          title="Total Returns"
          value={`${isPositiveReturn ? "+" : "-"}₱${Math.abs(stats.totalReturns).toLocaleString("en-PH", { minimumFractionDigits: 2 })}`}
          description={isPositiveReturn ? "Profit" : "Loss"}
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
        <div className="grid gap-4 md:grid-cols-2">
          <InvestmentReturnsChart investments={investments} />
          <InvestmentGrowthChart investments={investments} />
        </div>
      )}

      {/* Investments List */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold">All Investments</h2>
          {investments.length > 0 && (
            <p className="text-sm text-muted-foreground">
              {investments.length} {investments.length === 1 ? 'investment' : 'investments'}
            </p>
          )}
        </div>

        {investments.length === 0 ? (
          <div className="text-center py-12 border-2 border-dashed rounded-lg">
            <PieChart className="size-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No investments yet</h3>
            <p className="text-muted-foreground mb-4">
              Start tracking your investment portfolio
            </p>
            <Button onClick={() => setDialogOpen(true)}>
              <Plus className="size-4 mr-2" />
              Add Your First Investment
            </Button>
          </div>
        ) : (
          <Accordion type="multiple" className="space-y-3">
            {investments.map((investment) => (
              <AccordionItem
                key={investment.id}
                value={investment.id}
                className="border rounded-lg bg-card overflow-hidden"
              >
                <AccordionTrigger className="hover:no-underline px-4 py-3 hover:bg-accent/50 transition-colors">
                  <div className="flex items-center justify-between w-full pr-4">
                    <div className="flex items-center gap-3 flex-1">
                      <div className="p-2 rounded-lg bg-primary/10">
                        <TrendingUp className="size-5 text-primary" />
                      </div>
                      <div className="text-left">
                        <h3 className="font-semibold text-base">{investment.name}</h3>
                        {investment.notes && (
                          <p className="text-sm text-muted-foreground line-clamp-1">{investment.notes}</p>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-4 text-sm">
                      {/* Reminder indicator in accordion header */}
                      {(() => {
                        const linkedReminders = remindersMap?.get(investment.id) || [];
                        const pendingCount = linkedReminders.filter((r) => r.status === "pending").length;
                        if (linkedReminders.length > 0 || investment.auto_create_reminder) {
                          return (
                            <Badge
                              variant="outline"
                              className={`${
                                pendingCount > 0
                                  ? "bg-amber-500/10 text-amber-500 border-amber-500/20"
                                  : "bg-emerald/10 text-emerald border-emerald/20"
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
                      <div className="text-right">
                        <p className="text-muted-foreground text-xs">Amount</p>
                        <p className="font-semibold">₱{investment.amount.toLocaleString("en-PH", { minimumFractionDigits: 2 })}</p>
                      </div>
                      {investment.children && investment.children.length > 0 && (
                        <div className="text-right">
                          <p className="text-muted-foreground text-xs">Returns</p>
                          <p className="font-semibold text-emerald">{investment.children.length} payments</p>
                        </div>
                      )}
                    </div>
                  </div>
                </AccordionTrigger>
                <AccordionContent className="px-4 pb-4">
                  <div className="space-y-4 pt-2">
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
                          <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide px-3 py-1 bg-muted rounded-full">
                            Related Returns ({investment.children.length})
                          </span>
                          <div className="h-px flex-1 bg-border" />
                        </div>
                        <div className="overflow-x-auto border rounded-lg">
                          <table className="w-full text-sm">
                            <thead className="bg-muted/50 border-b">
                              <tr>
                                <th className="text-left p-3 font-medium text-muted-foreground">Type</th>
                                <th className="text-left p-3 font-medium text-muted-foreground">Description</th>
                                <th className="text-right p-3 font-medium text-muted-foreground">Date</th>
                                <th className="text-right p-3 font-medium text-muted-foreground">Amount</th>
                                <th className="text-right p-3 font-medium text-muted-foreground">Actions</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y">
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
                                  other: "Other",
                                };

                                return (
                                  <tr key={child.id} className="hover:bg-muted/30 transition-colors">
                                    <td className="p-3">
                                      <div className="flex items-center gap-2">
                                        <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-muted text-xs font-medium">
                                          {investmentTypeLabels[child.investment_type]}
                                        </span>
                                        <span className="text-xs text-muted-foreground">
                                          {transactionTypeLabels[child.transaction_type]}
                                        </span>
                                      </div>
                                    </td>
                                    <td className="p-3 text-muted-foreground max-w-xs truncate">
                                      {child.notes || "—"}
                                    </td>
                                    <td className="p-3 text-right text-muted-foreground whitespace-nowrap">
                                      {transactionDate.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                                    </td>
                                    <td className="p-3 text-right font-semibold whitespace-nowrap">
                                      ₱{amount.toLocaleString("en-PH", { minimumFractionDigits: 2 })}
                                    </td>
                                    <td className="p-3">
                                      <div className="flex items-center justify-end gap-1">
                                        <button
                                          onClick={() => handleEdit(child)}
                                          className="p-1.5 hover:bg-muted rounded transition-colors"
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
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {selectedInvestment ? "Edit Investment" : "Add Investment"}
            </DialogTitle>
            <DialogDescription>
              {selectedInvestment ? "Update your investment details below." : "Add a new investment to track your portfolio."}
            </DialogDescription>
          </DialogHeader>
          <InvestmentForm
            investment={selectedInvestment}
            parentInvestments={parentInvestments}
            onSuccess={handleSuccess}
            onCancel={handleCancel}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
