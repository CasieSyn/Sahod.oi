"use client";

import { useState, useTransition, Fragment, useMemo } from "react";
import { format, startOfMonth, endOfMonth, subMonths, isWithinInterval, parseISO } from "date-fns";
import {
  MoreHorizontal,
  Pencil,
  Trash2,
  TrendingDown,
  TrendingUp,
  Link2Off,
  ChevronDown,
  ChevronRight,
  Filter,
  Calendar,
  X,
} from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { RecordDialog } from "./record-dialog";
import { deleteRecord } from "@/features/records/actions/delete-record";
import { unlinkDeduction } from "@/features/records/actions/link-deduction";
import type { PayRecord, Category } from "@/types";

interface RecordsTableProps {
  records: PayRecord[];
  categories: Category[];
}

interface GroupedRecord extends PayRecord {
  linkedDeductions: PayRecord[];
  linkedAdditionalPay: PayRecord[];
}

type DateRangeFilter = "all" | "this_month" | "last_3_months" | "last_6_months" | "this_year";

interface MonthGroup {
  monthKey: string;
  monthLabel: string;
  records: GroupedRecord[];
  unlinkedDeductions: PayRecord[];
  totalIncome: number;
  totalDeductions: number;
  netAmount: number;
}

function groupRecords(records: PayRecord[]): {
  grouped: GroupedRecord[];
  unlinkedDeductions: PayRecord[];
} {
  // Get income records that DON'T have a parent (these are the main salary records)
  const mainIncomeRecords = records.filter((r) => r.type === "income" && !r.parent_record_id);
  const linkedDeductionsMap = new Map<string, PayRecord[]>();
  const linkedAdditionalPayMap = new Map<string, PayRecord[]>();

  records.forEach((r) => {
    if (r.type === "deduction" && r.parent_record_id) {
      const existing = linkedDeductionsMap.get(r.parent_record_id) || [];
      existing.push(r);
      linkedDeductionsMap.set(r.parent_record_id, existing);
    }
    // Additional pay is an income record with a parent_record_id
    if (r.type === "income" && r.parent_record_id) {
      const existing = linkedAdditionalPayMap.get(r.parent_record_id) || [];
      existing.push(r);
      linkedAdditionalPayMap.set(r.parent_record_id, existing);
    }
  });

  const grouped = mainIncomeRecords.map((income) => ({
    ...income,
    linkedDeductions: linkedDeductionsMap.get(income.id) || [],
    linkedAdditionalPay: linkedAdditionalPayMap.get(income.id) || [],
  }));

  const unlinkedDeductions = records.filter(
    (r) => r.type === "deduction" && !r.parent_record_id
  );

  return { grouped, unlinkedDeductions };
}

export function RecordsTable({ records, categories }: RecordsTableProps) {
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [expandedIncomes, setExpandedIncomes] = useState<Set<string>>(new Set());
  const [expandedMonths, setExpandedMonths] = useState<Set<string>>(new Set());

  // Filter states - income only (no type filter needed)
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [dateRangeFilter, setDateRangeFilter] = useState<DateRangeFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");

  // Filter and group records by month
  const monthGroups = useMemo(() => {
    // First apply filters
    let filteredRecords = [...records];

    // Date range filter
    if (dateRangeFilter !== "all") {
      const now = new Date();
      let startDate: Date;

      switch (dateRangeFilter) {
        case "this_month":
          startDate = startOfMonth(now);
          break;
        case "last_3_months":
          startDate = startOfMonth(subMonths(now, 2));
          break;
        case "last_6_months":
          startDate = startOfMonth(subMonths(now, 5));
          break;
        case "this_year":
          startDate = new Date(now.getFullYear(), 0, 1);
          break;
        default:
          startDate = new Date(0);
      }

      filteredRecords = filteredRecords.filter((r) => {
        const recordDate = parseISO(r.date);
        return isWithinInterval(recordDate, { start: startDate, end: endOfMonth(now) });
      });
    }

    // Search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filteredRecords = filteredRecords.filter(
        (r) =>
          r.description?.toLowerCase().includes(query) ||
          r.category?.name.toLowerCase().includes(query)
      );
    }

    // Type filter (affects which records are shown but keeps grouping intact)
    // Category filter
    if (categoryFilter !== "all") {
      filteredRecords = filteredRecords.filter((r) => r.category_id === categoryFilter);
    }

    // Group records - income only (no deductions displayed)
    const { grouped: displayGrouped } = groupRecords(filteredRecords);

    // Now group by month
    const monthMap = new Map<string, MonthGroup>();

    // Process grouped income records
    displayGrouped.forEach((income) => {
      const monthKey = format(parseISO(income.date), "yyyy-MM");
      const monthLabel = format(parseISO(income.date), "MMMM yyyy");

      if (!monthMap.has(monthKey)) {
        monthMap.set(monthKey, {
          monthKey,
          monthLabel,
          records: [],
          unlinkedDeductions: [],
          totalIncome: 0,
          totalDeductions: 0,
          netAmount: 0,
        });
      }

      const group = monthMap.get(monthKey)!;
      group.records.push(income);

      // Calculate totals
      const linkedAdditionalTotal = income.linkedAdditionalPay.reduce((sum, a) => sum + a.amount, 0);

      group.totalIncome += income.amount + linkedAdditionalTotal;
    });

    // Sort by month descending (newest first)
    return Array.from(monthMap.values()).sort((a, b) => b.monthKey.localeCompare(a.monthKey));
  }, [records, categoryFilter, dateRangeFilter, searchQuery]);

  // Calculate overall total income
  const totalIncome = useMemo(() => {
    return monthGroups.reduce((sum, group) => sum + group.totalIncome, 0);
  }, [monthGroups]);

  const toggleMonthExpanded = (monthKey: string) => {
    setExpandedMonths((prev) => {
      const next = new Set(prev);
      if (next.has(monthKey)) {
        next.delete(monthKey);
      } else {
        next.add(monthKey);
      }
      return next;
    });
  };

  const hasActiveFilters = categoryFilter !== "all" || dateRangeFilter !== "all" || searchQuery.trim() !== "";

  const clearFilters = () => {
    setCategoryFilter("all");
    setDateRangeFilter("all");
    setSearchQuery("");
  };

  const toggleExpanded = (incomeId: string) => {
    setExpandedIncomes((prev) => {
      const next = new Set(prev);
      if (next.has(incomeId)) {
        next.delete(incomeId);
      } else {
        next.add(incomeId);
      }
      return next;
    });
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-PH", {
      style: "currency",
      currency: "PHP",
    }).format(amount);
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    setIsDeleting(true);
    await deleteRecord(deleteId);
    setIsDeleting(false);
    setDeleteId(null);
  };

  const handleUnlink = (deductionId: string) => {
    startTransition(async () => {
      await unlinkDeduction(deductionId);
    });
  };

  if (records.length === 0) {
    return (
      <div className="rounded-md border border-border bg-card shadow-card">
        <div className="flex h-[300px] items-center justify-center">
          <div className="text-center">
            <p className="text-lg font-semibold text-foreground">No records found</p>
            <p className="text-sm text-muted-foreground mt-1">
              Add your first pay record to get started.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* Filters & Summary Card */}
      <div className="rounded-md border border-border bg-card shadow-card mb-6">
        {/* Filters Header */}
        <div className="p-4 border-b border-border">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              <Filter className="size-4 text-muted-foreground" />
              <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Filters</span>
            </div>

            {/* Search */}
            <div className="relative flex-1 min-w-[180px] max-w-[280px]">
              <Input
                placeholder="Search records..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="h-9 text-sm pl-3 pr-8"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                >
                  <X className="size-3.5" />
                </button>
              )}
            </div>

            {/* Category Filter */}
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-[160px] h-9 text-sm">
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {categories.map((cat) => (
                  <SelectItem key={cat.id} value={cat.id}>
                    <div className="flex items-center gap-2">
                      <div className="size-2 rounded-full" style={{ backgroundColor: cat.color }} />
                      {cat.name}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Date Range Filter */}
            <Select value={dateRangeFilter} onValueChange={(v) => setDateRangeFilter(v as DateRangeFilter)}>
              <SelectTrigger className="w-[150px] h-9 text-sm">
                <Calendar className="size-3.5 mr-1.5 text-muted-foreground" />
                <SelectValue placeholder="Date Range" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Time</SelectItem>
                <SelectItem value="this_month">This Month</SelectItem>
                <SelectItem value="last_3_months">Last 3 Months</SelectItem>
                <SelectItem value="last_6_months">Last 6 Months</SelectItem>
                <SelectItem value="this_year">This Year</SelectItem>
              </SelectContent>
            </Select>

            {/* Clear Filters */}
            {hasActiveFilters && (
              <Button variant="ghost" size="sm" onClick={clearFilters} className="h-9 text-sm text-muted-foreground hover:text-foreground">
                <X className="size-3.5 mr-1" />
                Clear
              </Button>
            )}
          </div>
        </div>

        {/* Summary Stats */}
        <div className="p-4 bg-muted/30">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">Total Income</p>
              <p className="text-2xl font-bold text-success">
                +{formatCurrency(totalIncome)}
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs text-muted-foreground">
                {monthGroups.length} month{monthGroups.length !== 1 ? 's' : ''} • {monthGroups.reduce((sum, g) => sum + g.records.length, 0)} records
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Monthly Grouped Records */}
      {monthGroups.length === 0 ? (
        <div className="rounded-md border border-border bg-card shadow-card">
          <div className="flex h-[200px] items-center justify-center">
            <div className="text-center">
              <p className="text-lg font-semibold text-foreground">No records match your filters</p>
              <p className="text-sm text-muted-foreground mt-1">
                Try adjusting your filter criteria
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {monthGroups.map((monthGroup) => {
            const isMonthExpanded = !expandedMonths.has(monthGroup.monthKey);

            return (
              <div key={monthGroup.monthKey} className="rounded-md border border-border bg-card shadow-card overflow-hidden">
                {/* Month Header */}
                <button
                  onClick={() => toggleMonthExpanded(monthGroup.monthKey)}
                  className="w-full flex items-center justify-between p-4 bg-muted/40 hover:bg-muted/60 transition-colors border-b border-border"
                >
                  <div className="flex items-center gap-3">
                    <div className="size-7 rounded-md bg-primary/10 flex items-center justify-center">
                      {isMonthExpanded ? (
                        <ChevronDown className="size-4 text-primary" />
                      ) : (
                        <ChevronRight className="size-4 text-primary" />
                      )}
                    </div>
                    <span className="font-semibold text-foreground">{monthGroup.monthLabel}</span>
                    <Badge variant="secondary" className="text-xs font-medium">
                      {monthGroup.records.length} record{monthGroup.records.length !== 1 ? 's' : ''}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-muted-foreground">Total:</span>
                    <span className="font-bold text-success">+{formatCurrency(monthGroup.totalIncome)}</span>
                  </div>
                </button>

                {/* Month Records */}
                {isMonthExpanded && (
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-muted/20 hover:bg-muted/20">
                        <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Type</TableHead>
                        <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Description</TableHead>
                        <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Category</TableHead>
                        <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Date</TableHead>
                        <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground text-right">Amount</TableHead>
                        <TableHead className="w-[50px]"></TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {/* Income records for this month */}
                      {monthGroup.records.map((income) => {
              const hasLinkedItems = income.linkedDeductions.length > 0 || income.linkedAdditionalPay.length > 0;
              const isExpanded = expandedIncomes.has(income.id);
              const totalLinkedDeductions = income.linkedDeductions.reduce(
                (sum, d) => sum + d.amount,
                0
              );
              const totalLinkedAdditionalPay = income.linkedAdditionalPay.reduce(
                (sum, a) => sum + a.amount,
                0
              );
              const netAmount = income.amount + totalLinkedAdditionalPay - totalLinkedDeductions;

              return (
                <Fragment key={income.id}>
                  <TableRow className={hasLinkedItems && isExpanded ? "border-b-0" : ""}>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {hasLinkedItems ? (
                          <Button
                            variant="ghost"
                            size="icon"
                            className="size-6"
                            onClick={() => toggleExpanded(income.id)}
                            aria-expanded={isExpanded}
                            aria-label={isExpanded ? "Collapse linked records" : "Expand linked records"}
                          >
                            {isExpanded ? (
                              <ChevronDown className="size-4" />
                            ) : (
                              <ChevronRight className="size-4" />
                            )}
                          </Button>
                        ) : (
                          <div className="w-6" />
                        )}
                        <div className="flex size-8 items-center justify-center rounded-full bg-emerald/10 text-emerald">
                          <TrendingUp className="size-4" />
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="font-medium">
                      <div>
                        {income.description || "-"}
                        {hasLinkedItems && (
                          <div className="text-xs text-muted-foreground">
                            {income.linkedAdditionalPay.length > 0 && (
                              <span>{income.linkedAdditionalPay.length} additional pay</span>
                            )}
                            {income.linkedAdditionalPay.length > 0 && income.linkedDeductions.length > 0 && ", "}
                            {income.linkedDeductions.length > 0 && (
                              <span>{income.linkedDeductions.length} deduction{income.linkedDeductions.length > 1 ? "s" : ""}</span>
                            )}
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      {income.category ? (
                        <Badge
                          variant="secondary"
                          style={{
                            backgroundColor: `${income.category.color}20`,
                            color: income.category.color,
                          }}
                        >
                          {income.category.name}
                        </Badge>
                      ) : (
                        <span className="text-muted-foreground">-</span>
                      )}
                    </TableCell>
                    <TableCell>{format(new Date(income.date), "MMM d, yyyy")}</TableCell>
                    <TableCell className="text-right">
                      <div className="font-semibold text-emerald">
                        +{formatCurrency(income.amount)}
                      </div>
                      {hasLinkedItems && (
                        <div className="text-xs text-muted-foreground">
                          Net: {formatCurrency(netAmount)}
                        </div>
                      )}
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="size-8">
                            <MoreHorizontal className="size-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <RecordDialog
                            record={income}
                            categories={categories}
                            trigger={
                              <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                                <Pencil className="mr-2 size-4" />
                                Edit
                              </DropdownMenuItem>
                            }
                          />
                          <DropdownMenuItem
                            className="text-destructive focus:text-destructive"
                            onSelect={() => setDeleteId(income.id)}
                          >
                            <Trash2 className="mr-2 size-4" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                  {/* Show linked additional pay when expanded */}
                  {isExpanded && income.linkedAdditionalPay.map((additionalPay) => (
                    <TableRow
                      key={additionalPay.id}
                      className="bg-emerald/5 border-b-0"
                    >
                      <TableCell className="pl-10">
                        <div className="flex items-center gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="size-6"
                            onClick={() => handleUnlink(additionalPay.id)}
                            disabled={isPending}
                            title="Unlink from salary"
                          >
                            <Link2Off className="size-3 text-muted-foreground hover:text-destructive" />
                          </Button>
                          <div className="flex size-8 items-center justify-center rounded-full bg-emerald/10 text-emerald">
                            <TrendingUp className="size-4" />
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="font-medium">{additionalPay.description || "-"}</TableCell>
                      <TableCell>
                        {additionalPay.category ? (
                          <Badge variant="secondary" style={{ backgroundColor: `${additionalPay.category.color}20`, color: additionalPay.category.color }}>
                            {additionalPay.category.name}
                          </Badge>
                        ) : <span className="text-muted-foreground">-</span>}
                      </TableCell>
                      <TableCell>{format(new Date(additionalPay.date), "MMM d, yyyy")}</TableCell>
                      <TableCell className="text-right font-semibold text-emerald">+{formatCurrency(additionalPay.amount)}</TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="size-8"><MoreHorizontal className="size-4" /></Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <RecordDialog record={additionalPay} categories={categories} trigger={<DropdownMenuItem onSelect={(e) => e.preventDefault()}><Pencil className="mr-2 size-4" />Edit</DropdownMenuItem>} />
                            <DropdownMenuItem className="text-destructive" onSelect={() => setDeleteId(additionalPay.id)}><Trash2 className="mr-2 size-4" />Delete</DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                  {/* Show linked deductions when expanded */}
                  {isExpanded && income.linkedDeductions.map((deduction, idx) => (
                    <TableRow
                      key={deduction.id}
                      className={`bg-muted/30 ${idx === income.linkedDeductions.length - 1 && income.linkedAdditionalPay.length === 0 ? "" : "border-b-0"}`}
                    >
                      <TableCell className="pl-10">
                        <div className="flex items-center gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="size-6"
                            onClick={() => handleUnlink(deduction.id)}
                            disabled={isPending}
                            title="Unlink from salary"
                          >
                            <Link2Off className="size-3 text-muted-foreground hover:text-destructive" />
                          </Button>
                          <div className="flex size-8 items-center justify-center rounded-full bg-destructive/10 text-destructive">
                            <TrendingDown className="size-4" />
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="font-medium">{deduction.description || "-"}</TableCell>
                      <TableCell>
                        {deduction.category ? (
                          <Badge variant="secondary" style={{ backgroundColor: `${deduction.category.color}20`, color: deduction.category.color }}>
                            {deduction.category.name}
                          </Badge>
                        ) : <span className="text-muted-foreground">-</span>}
                      </TableCell>
                      <TableCell>{format(new Date(deduction.date), "MMM d, yyyy")}</TableCell>
                      <TableCell className="text-right font-semibold text-destructive">-{formatCurrency(deduction.amount)}</TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="size-8"><MoreHorizontal className="size-4" /></Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <RecordDialog record={deduction} categories={categories} trigger={<DropdownMenuItem onSelect={(e) => e.preventDefault()}><Pencil className="mr-2 size-4" />Edit</DropdownMenuItem>} />
                            <DropdownMenuItem className="text-destructive" onSelect={() => setDeleteId(deduction.id)}><Trash2 className="mr-2 size-4" />Delete</DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                      </Fragment>
                    );
                  })}
                    </TableBody>
                  </Table>
                )}
              </div>
            );
          })}
        </div>
      )}
      <Dialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Record</DialogTitle>
            <DialogDescription>Are you sure you want to delete this record? This action cannot be undone.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteId(null)}>Cancel</Button>
            <Button variant="destructive" onClick={handleDelete} disabled={isDeleting}>{isDeleting ? "Deleting..." : "Delete"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
