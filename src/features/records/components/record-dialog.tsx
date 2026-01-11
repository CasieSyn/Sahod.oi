"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { RecordForm } from "./record-form";
import type { PayRecord, Category } from "@/types";

interface RecordDialogProps {
  record?: PayRecord;
  categories: Category[];
  trigger?: React.ReactNode;
}

export function RecordDialog({ record, categories, trigger }: RecordDialogProps) {
  const [open, setOpen] = useState(false);

  const defaultTrigger = (
    <Button>
      <Plus className="mr-2 size-4" />
      Add Record
    </Button>
  );

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger || defaultTrigger}</DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{record ? "Edit Record" : "Add New Record"}</DialogTitle>
          <DialogDescription>
            {record
              ? "Update the details of this pay record."
              : "Add a new income or deduction record."}
          </DialogDescription>
        </DialogHeader>
        <RecordForm
          record={record}
          categories={categories}
          onSuccess={() => setOpen(false)}
        />
      </DialogContent>
    </Dialog>
  );
}
