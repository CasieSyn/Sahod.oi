import Link from "next/link";
import { format } from "date-fns";
import { ArrowRight, TrendingDown, TrendingUp } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { PayRecord } from "@/types";

interface RecentRecordsProps {
  records: PayRecord[];
}

export function RecentRecords({ records }: RecentRecordsProps) {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Recent Records</CardTitle>
          <CardDescription>Your latest pay records</CardDescription>
        </div>
        <Button variant="ghost" size="sm" asChild>
          <Link href="/records">
            View all
            <ArrowRight className="ml-2 size-4" />
          </Link>
        </Button>
      </CardHeader>
      <CardContent>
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
      </CardContent>
    </Card>
  );
}
