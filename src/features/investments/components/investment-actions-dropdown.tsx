"use client";

import { useState } from "react";
import { MoreHorizontal, Plus, Wallet, Edit, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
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
import { QuickReturnDialog } from "./quick-return-dialog";
import { RecordAsIncomeDialog } from "./record-as-income-dialog";
import { deleteInvestment } from "../actions/manage-investments";
import type { Investment, Category } from "@/types";

interface InvestmentActionsDropdownProps {
  investment: Investment;
  categories: Category[];
  isParent: boolean;
  onEdit: (investment: Investment) => void;
}

export function InvestmentActionsDropdown({
  investment,
  categories,
  isParent,
  onEdit,
}: InvestmentActionsDropdownProps) {
  const [quickReturnOpen, setQuickReturnOpen] = useState(false);
  const [recordIncomeOpen, setRecordIncomeOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleDelete = async () => {
    setLoading(true);
    const result = await deleteInvestment(investment.id);
    setLoading(false);
    setDeleteDialogOpen(false);

    if (result.error) {
      toast.error(result.error);
    } else {
      toast.success("Investment deleted");
    }
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" className="size-8">
            <MoreHorizontal className="size-4" />
            <span className="sr-only">Open menu</span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          {isParent && (
            <>
              <DropdownMenuItem onSelect={() => setQuickReturnOpen(true)}>
                <Plus className="size-4" />
                Add Return/Payout
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => setRecordIncomeOpen(true)}>
                <Wallet className="size-4" />
                Record as Income
              </DropdownMenuItem>
              <DropdownMenuSeparator />
            </>
          )}
          <DropdownMenuItem onSelect={() => onEdit(investment)}>
            <Edit className="size-4" />
            Edit
          </DropdownMenuItem>
          <DropdownMenuItem
            variant="destructive"
            onSelect={() => setDeleteDialogOpen(true)}
          >
            <Trash2 className="size-4" />
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {isParent && (
        <>
          <QuickReturnDialog
            open={quickReturnOpen}
            onOpenChange={setQuickReturnOpen}
            parentInvestment={investment}
          />
          <RecordAsIncomeDialog
            open={recordIncomeOpen}
            onOpenChange={setRecordIncomeOpen}
            investment={investment}
            categories={categories}
          />
        </>
      )}

      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Investment</DialogTitle>
            <DialogDescription>
              Are you sure you want to permanently delete this investment? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeleteDialogOpen(false)}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={loading}
            >
              {loading ? "Deleting..." : "Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
