"use client";

import { useState, useActionState } from "react";
import { Plus, Pencil, Trash2, MoreHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CurrencyInput } from "@/components/ui/currency-input";
import { Label } from "@/components/ui/label";
import {
  ModernCard,
  ModernCardContent,
  ModernCardDescription,
  ModernCardHeader,
  ModernCardTitle,
} from "@/components/ui/modern-card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  createCategory,
  updateCategory,
  deleteCategory,
} from "@/features/categories/actions/manage-categories";
import type { Category } from "@/types";

type ActionState = { error?: string; success?: boolean } | null;

const PRESET_COLORS = [
  "#22c55e",
  "#3b82f6",
  "#8b5cf6",
  "#ef4444",
  "#f97316",
  "#eab308",
  "#06b6d4",
  "#ec4899",
  "#6366f1",
  "#84cc16",
];

interface CategoriesManagerProps {
  categories: Category[];
}

export function CategoriesManager({ categories }: CategoriesManagerProps) {
  const [editCategory, setEditCategory] = useState<Category | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [addOpen, setAddOpen] = useState(false);

  const incomeCategories = categories.filter((c) => c.type === "income");
  const deductionCategories = categories.filter((c) => c.type === "deduction");

  const handleDelete = async () => {
    if (!deleteId) return;
    setIsDeleting(true);
    await deleteCategory(deleteId);
    setIsDeleting(false);
    setDeleteId(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <CategoryDialog
          open={addOpen}
          onOpenChange={setAddOpen}
          trigger={
            <Button>
              <Plus className="mr-2 size-4" />
              Add Category
            </Button>
          }
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <ModernCard>
          <ModernCardHeader>
            <ModernCardTitle className="text-green-600">Income Categories</ModernCardTitle>
            <ModernCardDescription>
              Categories for tracking income sources
            </ModernCardDescription>
          </ModernCardHeader>
          <ModernCardContent>
            {incomeCategories.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No income categories yet
              </p>
            ) : (
              <div className="space-y-2">
                {incomeCategories.map((category) => (
                  <CategoryItem
                    key={category.id}
                    category={category}
                    onEdit={() => setEditCategory(category)}
                    onDelete={() => setDeleteId(category.id)}
                  />
                ))}
              </div>
            )}
          </ModernCardContent>
        </ModernCard>

        <ModernCard>
          <ModernCardHeader>
            <ModernCardTitle className="text-red-600">Deduction Categories</ModernCardTitle>
            <ModernCardDescription>
              Categories for tracking deductions
            </ModernCardDescription>
          </ModernCardHeader>
          <ModernCardContent>
            {deductionCategories.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No deduction categories yet
              </p>
            ) : (
              <div className="space-y-2">
                {deductionCategories.map((category) => (
                  <CategoryItem
                    key={category.id}
                    category={category}
                    onEdit={() => setEditCategory(category)}
                    onDelete={() => setDeleteId(category.id)}
                  />
                ))}
              </div>
            )}
          </ModernCardContent>
        </ModernCard>
      </div>

      {/* Edit Dialog */}
      <CategoryDialog
        category={editCategory || undefined}
        open={!!editCategory}
        onOpenChange={(open) => !open && setEditCategory(null)}
      />

      {/* Delete Confirmation */}
      <Dialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Category</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this category? Records using this
              category will have their category set to none.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteId(null)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={isDeleting}
            >
              {isDeleting ? "Deleting..." : "Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function CategoryItem({
  category,
  onEdit,
  onDelete,
}: {
  category: Category;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <div className="flex items-center justify-between rounded-lg border p-3">
      <div className="flex items-center gap-3">
        <div
          className="size-4 rounded-full"
          style={{ backgroundColor: category.color }}
        />
        <span className="font-medium">{category.name}</span>
      </div>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" className="size-8">
            <MoreHorizontal className="size-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onClick={onEdit}>
            <Pencil className="mr-2 size-4" />
            Edit
          </DropdownMenuItem>
          <DropdownMenuItem
            className="text-destructive focus:text-destructive"
            onClick={onDelete}
          >
            <Trash2 className="mr-2 size-4" />
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

function CategoryDialog({
  category,
  open,
  onOpenChange,
  trigger,
}: {
  category?: Category;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  trigger?: React.ReactNode;
}) {
  const [selectedColor, setSelectedColor] = useState(
    category?.color || PRESET_COLORS[0]
  );

  const action = category ? updateCategory : createCategory;
  const [state, formAction, pending] = useActionState(
    async (prevState: ActionState, formData: FormData) => {
      const result = await action(prevState, formData);
      if (result.success && onOpenChange) {
        onOpenChange(false);
      }
      return result;
    },
    null
  );

  const content = (
    <DialogContent className="sm:max-w-[400px]">
      <DialogHeader>
        <DialogTitle>
          {category ? "Edit Category" : "Add Category"}
        </DialogTitle>
        <DialogDescription>
          {category
            ? "Update the category details."
            : "Create a new category for your records."}
        </DialogDescription>
      </DialogHeader>
      <form action={formAction} className="space-y-4">
        {category && <input type="hidden" name="id" value={category.id} />}
        <input type="hidden" name="color" value={selectedColor} />

        {state?.error && (
          <div className="p-3 text-sm text-red-500 bg-red-50 dark:bg-red-950 rounded-md">
            {state.error}
          </div>
        )}

        <div className="space-y-2">
          <Label htmlFor="name">Name</Label>
          <Input
            id="name"
            name="name"
            placeholder="Category name"
            defaultValue={category?.name}
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="type">Type</Label>
          <Select name="type" defaultValue={category?.type || "income"}>
            <SelectTrigger>
              <SelectValue placeholder="Select type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="income">Income</SelectItem>
              <SelectItem value="deduction">Deduction</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label>Color</Label>
          <div className="flex flex-wrap gap-2">
            {PRESET_COLORS.map((color) => (
              <button
                key={color}
                type="button"
                onClick={() => setSelectedColor(color)}
                className={`size-8 rounded-full transition-all ${
                  selectedColor === color
                    ? "ring-2 ring-offset-2 ring-primary"
                    : "hover:scale-110"
                }`}
                style={{ backgroundColor: color }}
              />
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="default_amount">Default Amount (Optional)</Label>
          <CurrencyInput
            id="default_amount"
            name="default_amount"
            placeholder="0.00"
            defaultValue={category?.default_amount !== null && category?.default_amount !== undefined ? category.default_amount : ""}
          />
          <p className="text-xs text-muted-foreground">
            Pre-fill this amount when creating records with this category
          </p>
        </div>

        <DialogFooter>
          <Button type="submit" disabled={pending}>
            {pending ? "Saving..." : category ? "Update" : "Create"}
          </Button>
        </DialogFooter>
      </form>
    </DialogContent>
  );

  if (trigger) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogTrigger asChild>{trigger}</DialogTrigger>
        {content}
      </Dialog>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {content}
    </Dialog>
  );
}
