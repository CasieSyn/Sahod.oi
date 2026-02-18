"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import { Calendar } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

const FILTER_TYPES = [
  { value: "all", label: "All Time" },
  { value: "month", label: "Month" },
  { value: "year", label: "Year" },
  { value: "range", label: "Range" },
];

const currentYear = new Date().getFullYear();
const YEARS = [currentYear - 1, currentYear, currentYear + 1];

interface DateFilterProps {
  defaultFilterType?: string;
}

export function DateFilter({ defaultFilterType = "month" }: DateFilterProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();

  const [mounted, setMounted] = useState(false);
  const [filterType, setFilterType] = useState(searchParams.get("filterType") || defaultFilterType);
  const [month, setMonth] = useState(searchParams.get("month") || (new Date().getMonth() + 1).toString());
  const [year, setYear] = useState(searchParams.get("year") || currentYear.toString());
  const [startMonth, setStartMonth] = useState(searchParams.get("startMonth") || "1");
  const [endMonth, setEndMonth] = useState(searchParams.get("endMonth") || "12");

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const params = new URLSearchParams();
    params.set("filterType", filterType);
    params.set("year", year);

    if (filterType === "month") {
      params.set("month", month);
    } else if (filterType === "range") {
      params.set("startMonth", startMonth);
      params.set("endMonth", endMonth);
    }

    router.push(`${pathname}?${params.toString()}`);
  }, [filterType, month, year, startMonth, endMonth, router, pathname]);

  // Show skeleton while mounting to avoid hydration mismatch
  if (!mounted) {
    return (
      <div className="flex flex-wrap items-center gap-2">
        <Skeleton className="h-9 w-[120px]" />
        <Skeleton className="h-9 w-[120px]" />
        <Skeleton className="h-9 w-[90px]" />
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {/* Date Icon with Primary Border - NobleUI Style */}
      <div className="flex items-center gap-2 border border-primary rounded-md px-3 h-9 bg-transparent">
        <Calendar className="h-4 w-4 text-primary" />
        <Select value={filterType} onValueChange={setFilterType}>
          <SelectTrigger className="h-7 w-auto border-0 bg-transparent p-0 text-sm focus:ring-0">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {FILTER_TYPES.map((type) => (
              <SelectItem key={type.value} value={type.value}>
                {type.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {filterType === "month" && (
        <Select value={month} onValueChange={setMonth}>
          <SelectTrigger className="h-9 w-[130px] border-primary bg-transparent text-sm">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {MONTHS.map((m, idx) => (
              <SelectItem key={m} value={(idx + 1).toString()}>
                {m}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}

      {filterType === "range" && (
        <>
          <Select value={startMonth} onValueChange={setStartMonth}>
            <SelectTrigger className="h-9 w-[120px] border-primary bg-transparent text-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {MONTHS.map((m, idx) => (
                <SelectItem key={m} value={(idx + 1).toString()}>
                  {m}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <span className="text-muted-foreground">to</span>
          <Select value={endMonth} onValueChange={setEndMonth}>
            <SelectTrigger className="h-9 w-[120px] border-primary bg-transparent text-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {MONTHS.map((m, idx) => (
                <SelectItem
                  key={m}
                  value={(idx + 1).toString()}
                  disabled={idx + 1 < parseInt(startMonth)}
                >
                  {m}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </>
      )}

      {filterType !== "all" && (
        <Select value={year} onValueChange={setYear}>
          <SelectTrigger className="h-9 w-[90px] border-primary bg-transparent text-sm">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {YEARS.map((y) => (
              <SelectItem key={y} value={y.toString()}>
                {y}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}
    </div>
  );
}
