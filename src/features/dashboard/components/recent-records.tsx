"use client";

import Link from "next/link";
import { format } from "date-fns";
import { ArrowRight, TrendingDown, TrendingUp, Receipt } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { PayRecord } from "@/types";

interface RecentRecordsProps {
  records: PayRecord[];
}

export function RecentRecords({ records }: RecentRecordsProps) {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-PH", {
      style: "currency",
      currency: "PHP",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <div className="rounded-md border border-border bg-card shadow-card overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-border">
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-primary/10 p-2">
            <Receipt className="size-4 text-primary" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-foreground">Recent Transactions</h3>
            <p className="text-xs text-muted-foreground">Latest pay records</p>
          </div>
        </div>
        <Button variant="ghost" size="sm" asChild className="text-primary hover:text-primary hover:bg-primary/10">
          <Link href="/records" className="flex items-center gap-1.5">
            View All
            <ArrowRight className="size-4" />
          </Link>
        </Button>
      </div>

      {/* Table */}
      {records.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 px-4">
          <div className="rounded-full bg-muted p-3 mb-3">
            <Receipt className="size-6 text-muted-foreground" />
          </div>
          <p className="text-sm font-medium text-foreground">No records yet</p>
          <p className="text-xs text-muted-foreground mt-1">Start by adding your first pay record</p>
          <Button asChild size="sm" className="mt-4">
            <Link href="/records/new">Add Record</Link>
          </Button>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border bg-muted/30">
                <th className="text-left text-xs font-medium text-muted-foreground uppercase tracking-wider px-4 py-3">
                  Description
                </th>
                <th className="text-left text-xs font-medium text-muted-foreground uppercase tracking-wider px-4 py-3 hidden sm:table-cell">
                  Category
                </th>
                <th className="text-left text-xs font-medium text-muted-foreground uppercase tracking-wider px-4 py-3 hidden md:table-cell">
                  Date
                </th>
                <th className="text-right text-xs font-medium text-muted-foreground uppercase tracking-wider px-4 py-3">
                  Amount
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {records.map((record) => (
                <tr
                  key={record.id}
                  className="hover:bg-muted/30 transition-colors"
                >
                  {/* Description */}
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div
                        className={cn(
                          "flex size-8 items-center justify-center rounded-full flex-shrink-0",
                          record.type === "income"
                            ? "bg-success/10 text-success"
                            : "bg-danger/10 text-danger"
                        )}
                      >
                        {record.type === "income" ? (
                          <TrendingUp className="size-4" />
                        ) : (
                          <TrendingDown className="size-4" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-foreground truncate">
                          {record.description || record.category?.name || "Unnamed"}
                        </p>
                        <p className="text-xs text-muted-foreground sm:hidden">
                          {record.category?.name}
                        </p>
                      </div>
                    </div>
                  </td>

                  {/* Category */}
                  <td className="px-4 py-3 hidden sm:table-cell">
                    {record.category && (
                      <span
                        className="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium"
                        style={{
                          backgroundColor: `${record.category.color}15`,
                          color: record.category.color,
                        }}
                      >
                        {record.category.name}
                      </span>
                    )}
                  </td>

                  {/* Date */}
                  <td className="px-4 py-3 hidden md:table-cell">
                    <span className="text-sm text-muted-foreground">
                      {format(new Date(record.date), "MMM d, yyyy")}
                    </span>
                  </td>

                  {/* Amount */}
                  <td className="px-4 py-3 text-right">
                    <span
                      className={cn(
                        "text-sm font-semibold",
                        record.type === "income" ? "text-success" : "text-danger"
                      )}
                    >
                      {record.type === "income" ? "+" : "-"}
                      {formatCurrency(record.amount)}
                    </span>
                    <p className="text-xs text-muted-foreground md:hidden mt-0.5">
                      {format(new Date(record.date), "MMM d")}
                    </p>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
