"use client";

import { useState } from "react";
import { Plus, Pencil, Trash2, Tag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CurrencyInput } from "@/components/ui/currency-input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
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
import { toast } from "sonner";
import type { Category } from "@/types";
import { createCategory, updateCategory, deleteCategory } from "@/features/categories/actions/manage-categories";

interface CategoriesSettingsProps {
  categories: Category[];
}

const defaultColors = [
  "#22c55e", "#3b82f6", "#f59e0b", "#ef4444", "#8b5cf6",
  "#ec4899", "#06b6d4", "#84cc16", "#f97316", "#6366f1",
];

export function CategoriesSettings({ categories }: CategoriesSettingsProps) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [categoryToDelete, setCategoryToDelete] = useState<Category | null>(null);
  const [loading, setLoading] = useState(false);

  const incomeCategories = categories.filter((c) => c.type === "income");
  const deductionCategories = categories.filter((c) => c.type === "deduction");

  const handleEdit = (category: Category) => {
    setEditingCategory(category);
    setDialogOpen(true);
  };

  const handleDelete = async () => {
    if (!categoryToDelete) return;

    setLoading(true);
    const result = await deleteCategory(categoryToDelete.id);
    setLoading(false);

    if (result?.error) {
      toast.error(result.error);
    } else {
      toast.success("Category deleted");
      setDeleteDialogOpen(false);
      setCategoryToDelete(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);

    setLoading(true);

    if (editingCategory) {
      formData.append("id", editingCategory.id);
      const result = await updateCategory(null, formData);
      if (result?.error) {
        toast.error(result.error);
      } else {
        toast.success("Category updated");
        setDialogOpen(false);
        setEditingCategory(null);
      }
    } else {
      const result = await createCategory(null, formData);
      if (result?.error) {
        toast.error(result.error);
      } else {
        toast.success("Category created");
        setDialogOpen(false);
      }
    }

    setLoading(false);
  };

  const CategoryCard = ({ category }: { category: Category }) => (
    <div className="flex items-center justify-between p-3 rounded-lg border border-border bg-background hover:bg-muted/30 transition-colors">
      <div className="flex items-center gap-3 min-w-0">
        <div
          className="size-4 rounded-full shrink-0"
          style={{ backgroundColor: category.color }}
        />
        <div className="min-w-0">
          <p className="font-medium text-sm truncate">{category.name}</p>
          {category.default_amount && (
            <p className="text-xs text-muted-foreground">
              Default: ₱{category.default_amount.toLocaleString()}
            </p>
          )}
        </div>
      </div>
      <div className="flex items-center gap-1 shrink-0">
        <Button
          size="icon"
          variant="ghost"
          className="size-7"
          onClick={() => handleEdit(category)}
        >
          <Pencil className="size-3.5" />
        </Button>
        <Button
          size="icon"
          variant="ghost"
          className="size-7 text-danger hover:text-danger"
          onClick={() => {
            setCategoryToDelete(category);
            setDeleteDialogOpen(true);
          }}
        >
          <Trash2 className="size-3.5" />
        </Button>
      </div>
    </div>
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Label className="text-base">Categories</Label>
        <Button
          size="sm"
          variant="outline"
          onClick={() => {
            setEditingCategory(null);
            setDialogOpen(true);
          }}
        >
          <Plus className="size-4 mr-1" />
          Add
        </Button>
      </div>

      {categories.length === 0 ? (
        <div className="text-center py-8 border border-dashed border-border rounded-lg">
          <Tag className="size-8 mx-auto text-muted-foreground mb-2" />
          <p className="text-sm text-muted-foreground">No categories yet</p>
          <p className="text-xs text-muted-foreground mt-1">Add categories to organize your income and deductions</p>
        </div>
      ) : (
        <div className="space-y-4">
          {incomeCategories.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="bg-success/10 text-success border-success/20">
                  Income
                </Badge>
                <span className="text-xs text-muted-foreground">{incomeCategories.length} categories</span>
              </div>
              <div className="space-y-2">
                {incomeCategories.map((category) => (
                  <CategoryCard key={category.id} category={category} />
                ))}
              </div>
            </div>
          )}

          {deductionCategories.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="bg-danger/10 text-danger border-danger/20">
                  Deduction
                </Badge>
                <span className="text-xs text-muted-foreground">{deductionCategories.length} categories</span>
              </div>
              <div className="space-y-2">
                {deductionCategories.map((category) => (
                  <CategoryCard key={category.id} category={category} />
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Add/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{editingCategory ? "Edit Category" : "Add Category"}</DialogTitle>
            <DialogDescription>
              {editingCategory ? "Update your category details" : "Create a new category for organizing your records"}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Name</Label>
              <Input
                id="name"
                name="name"
                placeholder="e.g., Bonus, SSS, etc."
                defaultValue={editingCategory?.name || ""}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="type">Type</Label>
              <Select name="type" defaultValue={editingCategory?.type || "income"}>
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
              <Label htmlFor="color">Color</Label>
              <div className="flex flex-wrap gap-2">
                {defaultColors.map((color) => (
                  <label key={color} className="cursor-pointer">
                    <input
                      type="radio"
                      name="color"
                      value={color}
                      defaultChecked={editingCategory?.color === color || (!editingCategory && color === defaultColors[0])}
                      className="sr-only peer"
                    />
                    <div
                      className="size-8 rounded-full border-2 border-transparent peer-checked:border-foreground peer-checked:ring-2 peer-checked:ring-offset-2 peer-checked:ring-offset-background peer-checked:ring-primary transition-all"
                      style={{ backgroundColor: color }}
                    />
                  </label>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="default_amount">Default Amount (Optional)</Label>
              <CurrencyInput
                id="default_amount"
                name="default_amount"
                placeholder="0.00"
                defaultValue={editingCategory?.default_amount || ""}
              />
              <p className="text-xs text-muted-foreground">Pre-fill this amount when creating records</p>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={loading}>
                {loading ? "Saving..." : editingCategory ? "Update" : "Create"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Category</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete &quot;{categoryToDelete?.name}&quot;? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDelete} disabled={loading}>
              {loading ? "Deleting..." : "Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
