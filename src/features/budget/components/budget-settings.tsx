"use client";

import { useState, useEffect, useActionState } from "react";
import { Settings } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { updateBudgetPercentages } from "../actions/manage-budget";
import type { Budget } from "@/types";

interface BudgetSettingsProps {
  budget: Budget;
}

type ActionState = { error?: string; success?: boolean } | null;

const PRESETS = [
  { label: "50/30/20", needs: 50, wants: 30, savings: 20 },
  { label: "60/20/20", needs: 60, wants: 20, savings: 20 },
  { label: "70/20/10", needs: 70, wants: 20, savings: 10 },
  { label: "80/10/10", needs: 80, wants: 10, savings: 10 },
];

export function BudgetSettings({ budget }: BudgetSettingsProps) {
  const [open, setOpen] = useState(false);
  const [needs, setNeeds] = useState(budget.needs_percentage);
  const [wants, setWants] = useState(budget.wants_percentage);
  const [savings, setSavings] = useState(budget.savings_percentage);
  const [state, formAction] = useActionState<ActionState, FormData>(updateBudgetPercentages, null);
  const [isPending, setIsPending] = useState(false);

  const total = needs + wants + savings;
  const isValid = total === 100;

  useEffect(() => {
    if (state?.success) {
      setOpen(false);
      setIsPending(false);
    } else if (state?.error) {
      setIsPending(false);
    }
  }, [state]);

  const applyPreset = (preset: typeof PRESETS[0]) => {
    setNeeds(preset.needs);
    setWants(preset.wants);
    setSavings(preset.savings);
  };

  const handleSubmit = (formData: FormData) => {
    setIsPending(true);
    formAction(formData);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="gap-1.5">
          <Settings className="size-4" />
          Settings
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[400px]">
        <DialogHeader>
          <DialogTitle>Budget Settings</DialogTitle>
        </DialogHeader>

        <form action={handleSubmit} className="space-y-4">
          <input type="hidden" name="budget_id" value={budget.id} />
          <input type="hidden" name="needs_percentage" value={needs} />
          <input type="hidden" name="wants_percentage" value={wants} />
          <input type="hidden" name="savings_percentage" value={savings} />

          {state?.error && (
            <div className="rounded-md bg-destructive/15 p-3 text-sm text-destructive">
              {state.error}
            </div>
          )}

          <div className="space-y-2">
            <Label className="text-xs text-muted-foreground">Quick Presets</Label>
            <div className="flex flex-wrap gap-2">
              {PRESETS.map((preset) => (
                <Button
                  key={preset.label}
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => applyPreset(preset)}
                  className={
                    needs === preset.needs &&
                    wants === preset.wants &&
                    savings === preset.savings
                      ? "border-primary"
                      : ""
                  }
                >
                  {preset.label}
                </Button>
              ))}
            </div>
          </div>

          <div className="grid gap-4">
            <div className="space-y-2">
              <Label htmlFor="needs" className="flex items-center gap-2">
                <div className="size-3 rounded-full bg-blue-500" />
                Needs
              </Label>
              <div className="flex items-center gap-2">
                <Input
                  id="needs"
                  type="number"
                  min="0"
                  max="100"
                  value={needs}
                  onChange={(e) => setNeeds(Number(e.target.value))}
                  className="w-24"
                />
                <span className="text-muted-foreground">%</span>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="wants" className="flex items-center gap-2">
                <div className="size-3 rounded-full bg-purple-500" />
                Wants
              </Label>
              <div className="flex items-center gap-2">
                <Input
                  id="wants"
                  type="number"
                  min="0"
                  max="100"
                  value={wants}
                  onChange={(e) => setWants(Number(e.target.value))}
                  className="w-24"
                />
                <span className="text-muted-foreground">%</span>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="savings" className="flex items-center gap-2">
                <div className="size-3 rounded-full bg-green-500" />
                Savings
              </Label>
              <div className="flex items-center gap-2">
                <Input
                  id="savings"
                  type="number"
                  min="0"
                  max="100"
                  value={savings}
                  onChange={(e) => setSavings(Number(e.target.value))}
                  className="w-24"
                />
                <span className="text-muted-foreground">%</span>
              </div>
            </div>
          </div>

          <div className={`text-sm font-medium ${isValid ? "text-green-600" : "text-red-600"}`}>
            Total: {total}% {!isValid && "(Must equal 100%)"}
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={!isValid || isPending}>
              {isPending ? "Saving..." : "Save"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
