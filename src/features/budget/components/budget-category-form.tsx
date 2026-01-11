"use client";

import { useEffect, useTransition, useActionState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  createBudgetCategory,
  updateBudgetCategory,
  deleteBudgetCategory,
} from "../actions/manage-budget-categories";
import type { BudgetCategory } from "@/types";

interface BudgetCategoryFormProps {
  budgetId: string;
  type: "needs" | "wants" | "savings";
  category?: BudgetCategory;
  onClose: () => void;
}

type ActionState = { error?: string; success?: boolean } | null;

const PRESET_COLORS = [
  "#ef4444", "#f97316", "#eab308", "#22c55e", "#14b8a6",
  "#3b82f6", "#6366f1", "#a855f7", "#ec4899", "#6b7280",
];

export function BudgetCategoryForm({
  budgetId,
  type,
  category,
  onClose,
}: BudgetCategoryFormProps) {
  const isEditing = !!category;
  const action = isEditing ? updateBudgetCategory : createBudgetCategory;
  const [state, formAction] = useActionState<ActionState, FormData>(action, null);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    if (state?.success) {
      onClose();
    }
  }, [state, onClose]);

  const handleDelete = () => {
    if (!category) return;
    if (!confirm("Are you sure you want to delete this sub-budget?")) return;

    startTransition(async () => {
      const result = await deleteBudgetCategory(category.id);
      if (result?.success) {
        onClose();
      }
    });
  };

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[400px]">
        <DialogHeader>
          <DialogTitle>
            {isEditing ? "Edit Sub-budget" : "Add Sub-budget"}
          </DialogTitle>
        </DialogHeader>

        <form action={formAction} className="space-y-4">
          <input type="hidden" name="budget_id" value={budgetId} />
          <input type="hidden" name="type" value={type} />
          {isEditing && <input type="hidden" name="id" value={category.id} />}

          {state?.error && (
            <div className="rounded-md bg-destructive/15 p-3 text-sm text-destructive">
              {state.error}
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="name">Name</Label>
            <Input
              id="name"
              name="name"
              placeholder="e.g., Rent, Food, Medication"
              defaultValue={category?.name || ""}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="percentage">
              Percentage of {type.charAt(0).toUpperCase() + type.slice(1)}
            </Label>
            <div className="flex items-center gap-2">
              <Input
                id="percentage"
                name="percentage"
                type="number"
                min="0"
                max="100"
                step="1"
                placeholder="0"
                defaultValue={category?.percentage || ""}
                className="w-24"
                required
              />
              <span className="text-muted-foreground">%</span>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Color</Label>
            <div className="flex flex-wrap gap-2">
              {PRESET_COLORS.map((color) => (
                <label key={color} className="cursor-pointer">
                  <input
                    type="radio"
                    name="color"
                    value={color}
                    defaultChecked={category?.color === color || (!category && color === "#3b82f6")}
                    className="sr-only peer"
                  />
                  <div
                    className="size-8 rounded-full border-2 border-transparent peer-checked:border-foreground peer-checked:ring-2 peer-checked:ring-offset-2"
                    style={{ backgroundColor: color }}
                  />
                </label>
              ))}
            </div>
          </div>

          <DialogFooter className="gap-2 sm:gap-0">
            {isEditing && (
              <Button
                type="button"
                variant="destructive"
                onClick={handleDelete}
                disabled={isPending}
              >
                Delete
              </Button>
            )}
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? "Saving..." : isEditing ? "Save" : "Add"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
