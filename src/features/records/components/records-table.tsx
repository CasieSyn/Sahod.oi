"use client";

import { useState, useTransition, Fragment } from "react";
import { format } from "date-fns";
import {
  MoreHorizontal,
  Pencil,
  Trash2,
  TrendingDown,
  TrendingUp,
  Link2,
  Link2Off,
  ChevronDown,
  ChevronRight,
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
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { RecordDialog } from "./record-dialog";
import { deleteRecord } from "@/features/records/actions/delete-record";
import { linkDeduction, unlinkDeduction } from "@/features/records/actions/link-deduction";
import type { PayRecord, Category } from "@/types";

interface RecordsTableProps {
  records: PayRecord[];
  categories: Category[];
}

interface GroupedRecord extends PayRecord {
  linkedDeductions: PayRecord[];
  linkedAdditionalPay: PayRecord[];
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

  const { grouped, unlinkedDeductions } = groupRecords(records);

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

  const handleLink = (deductionId: string, incomeId: string) => {
    startTransition(async () => {
      await linkDeduction(deductionId, incomeId);
    });
  };

  const handleUnlink = (deductionId: string) => {
    startTransition(async () => {
      await unlinkDeduction(deductionId);
    });
  };

  if (records.length === 0) {
    return (
      <div className="flex h-[400px] items-center justify-center rounded-lg border border-dashed">
        <div className="text-center">
          <p className="text-lg font-medium">No records found</p>
          <p className="text-sm text-muted-foreground">
            Add your first pay record to get started.
          </p>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Type</TableHead>
              <TableHead>Description</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Date</TableHead>
              <TableHead className="text-right">Amount</TableHead>
              <TableHead className="w-[50px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {grouped.map((income) => {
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
            {unlinkedDeductions.length > 0 && (
              <>
                <TableRow className="bg-muted/50">
                  <TableCell colSpan={6} className="py-2">
                    <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                      <TrendingDown className="size-4" />
                      Unlinked Deductions
                    </div>
                  </TableCell>
                </TableRow>
                {unlinkedDeductions.map((deduction) => (
                  <TableRow key={deduction.id}>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <div className="w-6" />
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
                          {grouped.length > 0 && (
                            <>
                              <DropdownMenuSub>
                                <DropdownMenuSubTrigger>
                                  <Link2 className="mr-2 size-4" />
                                  Link to Salary
                                </DropdownMenuSubTrigger>
                                <DropdownMenuSubContent>
                                  {grouped.map((income) => (
                                    <DropdownMenuItem
                                      key={income.id}
                                      onSelect={() => handleLink(deduction.id, income.id)}
                                      disabled={isPending}
                                    >
                                      <div className="flex flex-col">
                                        <span className="font-medium">
                                          {income.description || income.category?.name || "Salary"}
                                        </span>
                                        <span className="text-xs text-muted-foreground">
                                          {format(new Date(income.date), "MMM d")} - {formatCurrency(income.amount)}
                                        </span>
                                      </div>
                                    </DropdownMenuItem>
                                  ))}
                                </DropdownMenuSubContent>
                              </DropdownMenuSub>
                              <DropdownMenuSeparator />
                            </>
                          )}
                          <RecordDialog record={deduction} categories={categories} trigger={<DropdownMenuItem onSelect={(e) => e.preventDefault()}><Pencil className="mr-2 size-4" />Edit</DropdownMenuItem>} />
                          <DropdownMenuItem className="text-destructive" onSelect={() => setDeleteId(deduction.id)}><Trash2 className="mr-2 size-4" />Delete</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </>
            )}
          </TableBody>
        </Table>
      </div>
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
