import Link from "next/link";
import { format } from "date-fns";
import { ArrowRight, TrendingDown, TrendingUp } from "lucide-react";
import {
  ModernCard,
  ModernCardContent,
  ModernCardDescription,
  ModernCardHeader,
  ModernCardTitle,
} from "@/components/ui/modern-card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { PayRecord } from "@/types";

interface RecentRecordsProps {
  records: PayRecord[];
}

export function RecentRecords({ records }: RecentRecordsProps) {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-PH", {
      style: "currency",
      currency: "PHP",
    }).format(amount);
  };

  return (
    <ModernCard>
      <ModernCardHeader className="flex flex-row items-center justify-between">
        <div>
          <ModernCardTitle>Recent Records</ModernCardTitle>
          <ModernCardDescription>Your latest pay records</ModernCardDescription>
        </div>
        <Button variant="ghost" size="sm" asChild>
          <Link href="/records">
            View all
            <ArrowRight className="ml-2 size-4" />
          </Link>
        </Button>
      </ModernCardHeader>
      <ModernCardContent>
        {records.length === 0 ? (
          <div className="flex h-[200px] items-center justify-center">
            <p className="text-muted-foreground">No records yet</p>
          </div>
        ) : (
          <div className="space-y-4">
            {records.map((record) => (
              <div
                key={record.id}
                className="flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`flex size-10 items-center justify-center rounded-full ${
                      record.type === "income"
                        ? "bg-green-100 text-green-600 dark:bg-green-950 dark:text-green-400"
                        : "bg-red-100 text-red-600 dark:bg-red-950 dark:text-red-400"
                    }`}
                  >
                    {record.type === "income" ? (
                      <TrendingUp className="size-5" />
                    ) : (
                      <TrendingDown className="size-5" />
                    )}
                  </div>
                  <div>
                    <p className="font-medium">
                      {record.description || record.category?.name || "Unnamed"}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {format(new Date(record.date), "MMM d, yyyy")}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p
                    className={`font-semibold ${
                      record.type === "income" ? "text-green-600" : "text-red-600"
                    }`}
                  >
                    {record.type === "income" ? "+" : "-"}
                    {formatCurrency(record.amount)}
                  </p>
                  {record.category && (
                    <Badge
                      variant="secondary"
                      className="mt-1"
                      style={{
                        backgroundColor: `${record.category.color}20`,
                        color: record.category.color,
                      }}
                    >
                      {record.category.name}
                    </Badge>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </ModernCardContent>
    </ModernCard>
  );
}
