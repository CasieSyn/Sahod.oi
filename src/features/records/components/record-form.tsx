"use client";

import { useActionState } from "react";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { createRecord } from "@/features/records/actions/create-record";
import { updateRecord } from "@/features/records/actions/update-record";
import type { PayRecord, Category } from "@/types";

interface RecordFormProps {
  record?: PayRecord;
  categories: Category[];
  onSuccess?: () => void;
}

type ActionState = { error?: string; success?: boolean } | null;

export function RecordForm({ record, categories, onSuccess }: RecordFormProps) {
  const action = record ? updateRecord : createRecord;
  const [state, formAction, pending] = useActionState(
    async (prevState: ActionState, formData: FormData) => {
      const result = await action(prevState, formData);
      if (result.success && onSuccess) {
        onSuccess();
      }
      return result;
    },
    null
  );

  const incomeCategories = categories.filter((c) => c.type === "income");
  const deductionCategories = categories.filter((c) => c.type === "deduction");

  return (
    <form action={formAction} className="space-y-4">
      {record && <input type="hidden" name="id" value={record.id} />}

      {state?.error && (
        <div className="p-3 text-sm text-red-500 bg-red-50 dark:bg-red-950 rounded-md">
          {state.error}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="amount">Amount</Label>
          <Input
            id="amount"
            name="amount"
            type="number"
            step="0.01"
            min="0.01"
            placeholder="0.00"
            defaultValue={record?.amount}
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="date">Date</Label>
          <Input
            id="date"
            name="date"
            type="date"
            defaultValue={record?.date || format(new Date(), "yyyy-MM-dd")}
            required
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="type">Type</Label>
        <Select name="type" defaultValue={record?.type || "income"}>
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
        <Label htmlFor="category_id">Category</Label>
        <Select name="category_id" defaultValue={record?.category_id || undefined}>
          <SelectTrigger>
            <SelectValue placeholder="Select category" />
          </SelectTrigger>
          <SelectContent>
            {incomeCategories.length > 0 && (
              <SelectGroup>
                <SelectLabel>Income</SelectLabel>
                {incomeCategories.map((category) => (
                  <SelectItem key={category.id} value={category.id}>
                    <div className="flex items-center gap-2">
                      <div
                        className="size-3 rounded-full"
                        style={{ backgroundColor: category.color }}
                      />
                      {category.name}
                    </div>
                  </SelectItem>
                ))}
              </SelectGroup>
            )}
            {deductionCategories.length > 0 && (
              <SelectGroup>
                <SelectLabel>Deductions</SelectLabel>
                {deductionCategories.map((category) => (
                  <SelectItem key={category.id} value={category.id}>
                    <div className="flex items-center gap-2">
                      <div
                        className="size-3 rounded-full"
                        style={{ backgroundColor: category.color }}
                      />
                      {category.name}
                    </div>
                  </SelectItem>
                ))}
              </SelectGroup>
            )}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Description (Optional)</Label>
        <Textarea
          id="description"
          name="description"
          placeholder="Add a description..."
          defaultValue={record?.description || ""}
          rows={3}
        />
      </div>

      <div className="flex justify-end gap-2">
        <Button type="submit" disabled={pending}>
          {pending ? "Saving..." : record ? "Update Record" : "Add Record"}
        </Button>
      </div>
    </form>
  );
}
