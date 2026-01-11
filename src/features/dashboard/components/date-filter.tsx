"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

const FILTER_TYPES = [
  { value: "all", label: "All Time" },
  { value: "month", label: "Specific Month" },
  { value: "year", label: "Whole Year" },
  { value: "range", label: "Month Range" },
];

const currentYear = new Date().getFullYear();
const YEARS = [currentYear - 1, currentYear, currentYear + 1];

export function DateFilter() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();

  const [mounted, setMounted] = useState(false);
  const [filterType, setFilterType] = useState(searchParams.get("filterType") || "month");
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

  const getFilterLabel = () => {
    if (filterType === "all") {
      return "All Time";
    } else if (filterType === "month") {
      return `${MONTHS[parseInt(month) - 1]} ${year}`;
    } else if (filterType === "year") {
      return `Year ${year}`;
    } else {
      return `${MONTHS[parseInt(startMonth) - 1]} - ${MONTHS[parseInt(endMonth) - 1]} ${year}`;
    }
  };

  // Show skeleton while mounting to avoid hydration mismatch
  if (!mounted) {
    return (
      <Card>
        <CardContent className="pt-4">
          <div className="flex flex-wrap items-end gap-4">
            <div className="space-y-1.5">
              <Label className="text-xs">Filter Type</Label>
              <Skeleton className="h-9 w-[140px]" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Month</Label>
              <Skeleton className="h-9 w-[140px]" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Year</Label>
              <Skeleton className="h-9 w-[100px]" />
            </div>
            <div className="ml-auto">
              <Skeleton className="h-5 w-[150px]" />
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent className="pt-4">
        <div className="flex flex-wrap items-end gap-4">
          <div className="space-y-1.5">
            <Label className="text-xs">Filter Type</Label>
            <Select value={filterType} onValueChange={setFilterType}>
              <SelectTrigger className="w-[140px]">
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
            <div className="space-y-1.5">
              <Label className="text-xs">Month</Label>
              <Select value={month} onValueChange={setMonth}>
                <SelectTrigger className="w-[140px]">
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
            </div>
          )}

          {filterType === "range" && (
            <>
              <div className="space-y-1.5">
                <Label className="text-xs">From</Label>
                <Select value={startMonth} onValueChange={setStartMonth}>
                  <SelectTrigger className="w-[140px]">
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
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">To</Label>
                <Select value={endMonth} onValueChange={setEndMonth}>
                  <SelectTrigger className="w-[140px]">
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
              </div>
            </>
          )}

          {filterType !== "all" && (
            <div className="space-y-1.5">
              <Label className="text-xs">Year</Label>
              <Select value={year} onValueChange={setYear}>
                <SelectTrigger className="w-[100px]">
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
            </div>
          )}

          <div className="ml-auto text-sm text-muted-foreground">
            Showing: <span className="font-medium text-foreground">{getFilterLabel()}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
