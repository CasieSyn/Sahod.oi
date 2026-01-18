"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { Investment, InvestmentStats } from "@/types";
import { investmentSchema, validateFormData } from "@/lib/validations";
import { createInvestmentPayoutReminder, updateInvestmentPayoutReminder, deleteInvestmentPayoutReminder } from "../utils/auto-reminder";

export async function getInvestments(): Promise<Investment[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("investments")
    .select("*")
    .order("transaction_date", { ascending: false });

  if (error) {
    console.error("Error fetching investments:", error.message || error);
    console.log("Hint: Make sure you've run the database migration (supabase/investments-schema.sql)");
    return [];
  }

  if (!data) return [];

  // Group children under their parents
  const investmentMap = new Map<string, Investment>();
  const childrenMap = new Map<string, Investment[]>();

  // First pass: create map of all investments
  data.forEach((investment) => {
    investmentMap.set(investment.id, { ...investment, children: [] });
  });

  // Second pass: group children under parents
  data.forEach((investment) => {
    if (investment.parent_investment_id) {
      const children = childrenMap.get(investment.parent_investment_id) || [];
      children.push(investmentMap.get(investment.id)!);
      childrenMap.set(investment.parent_investment_id, children);
    }
  });

  // Third pass: attach children to parents
  childrenMap.forEach((children, parentId) => {
    const parent = investmentMap.get(parentId);
    if (parent) {
      parent.children = children;
    }
  });

  // Return only parent investments (null parent_investment_id)
  return Array.from(investmentMap.values()).filter((inv) => !inv.parent_investment_id);
}

export async function getParentInvestments(): Promise<Investment[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("investments")
    .select("*")
    .is("parent_investment_id", null)
    .order("transaction_date", { ascending: false });

  if (error) {
    console.error("Error fetching parent investments:", error.message || error);
    return [];
  }

  return data || [];
}

export async function getInvestmentStats(): Promise<InvestmentStats> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("investments")
    .select("*");

  if (error || !data) {
    if (error) {
      console.error("Error fetching investment stats:", error.message || error);
      console.log("Hint: Run the database migration: supabase/investments-schema.sql");
    }
    return {
      totalInvested: 0,
      currentValue: 0,
      totalReturns: 0,
      returnPercentage: 0,
      byType: [],
    };
  }

  // Calculate totals
  let totalInvested = 0;
  let currentValue = 0;

  // Group by type
  const byTypeMap = new Map<string, { invested: number; currentValue: number; count: number }>();

  data.forEach((investment) => {
    const amount = Number(investment.amount);
    const value = investment.current_value ? Number(investment.current_value) : amount;

    // Update totals based on transaction type
    if (investment.transaction_type === "buy") {
      totalInvested += amount;
      currentValue += value;
    } else if (investment.transaction_type === "sell") {
      totalInvested -= amount;
      currentValue -= value;
    } else if (investment.transaction_type === "dividend" || investment.transaction_type === "interest") {
      currentValue += amount;
    }

    // Group by type
    const typeData = byTypeMap.get(investment.investment_type) || {
      invested: 0,
      currentValue: 0,
      count: 0,
    };

    if (investment.transaction_type === "buy") {
      typeData.invested += amount;
      typeData.currentValue += value;
      typeData.count += 1;
    } else if (investment.transaction_type === "sell") {
      typeData.invested -= amount;
      typeData.currentValue -= value;
      typeData.count -= 1;
    } else {
      typeData.currentValue += amount;
    }

    byTypeMap.set(investment.investment_type, typeData);
  });

  const totalReturns = currentValue - totalInvested;
  const returnPercentage = totalInvested > 0 ? (totalReturns / totalInvested) * 100 : 0;

  const byType = Array.from(byTypeMap.entries())
    .map(([type, data]) => ({
      type,
      ...data,
    }))
    .filter((item) => item.count > 0);

  return {
    totalInvested,
    currentValue,
    totalReturns,
    returnPercentage,
    byType,
  };
}

export async function createInvestment(
  prevState: { error?: string; success?: boolean; fieldErrors?: Record<string, string> } | null,
  formData: FormData
) {
  try {
    const supabase = await createClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return { error: "Not authenticated. Please log in again." };
    }

    // Validate input
    const validation = validateFormData(investmentSchema, formData);
    if (!validation.success) {
      return { fieldErrors: validation.errors };
    }

    const parentInvestmentId = formData.get("parent_investment_id") as string;
    const startDate = formData.get("start_date") as string;

    const investmentData: Omit<Investment, "id" | "created_at" | "updated_at" | "children"> = {
      user_id: user.id,
      parent_investment_id: parentInvestmentId && parentInvestmentId !== "none" ? parentInvestmentId : null,
      name: validation.data.name,
      investment_type: validation.data.investment_type,
      amount: validation.data.amount,
      current_value: validation.data.current_value || null,
      transaction_type: validation.data.transaction_type,
      transaction_date: validation.data.transaction_date,
      start_date: startDate || null,
      notes: validation.data.notes || null,
    };

    const { error } = await supabase
      .from("investments")
      .insert(investmentData);

    if (error) {
      console.error("Error creating investment:", error);
      return { error: `Failed to create investment: ${error.message}` };
    }

    // Auto-create reminder for parent capital investments that have monthly payouts
    const hasMonthlyPayout = investmentData.notes?.toLowerCase().includes("monthly") ||
                             investmentData.notes?.toLowerCase().includes("pay-out") ||
                             investmentData.notes?.toLowerCase().includes("payout");

    if (!investmentData.parent_investment_id && hasMonthlyPayout) {
      await createInvestmentPayoutReminder({
        investmentName: investmentData.name,
        startDate: investmentData.start_date || investmentData.transaction_date,
        notes: investmentData.notes,
      });
    }

    revalidatePath("/investments");
    revalidatePath("/reminders");
    return { success: true };
  } catch (error) {
    console.error("Unexpected error:", error);
    return { error: "An unexpected error occurred. Please try again." };
  }
}

export async function updateInvestment(
  investmentId: string,
  prevState: { error?: string; success?: boolean; fieldErrors?: Record<string, string> } | null,
  formData: FormData
) {
  try {
    const supabase = await createClient();

    // Validate input
    const validation = validateFormData(investmentSchema, formData);
    if (!validation.success) {
      return { fieldErrors: validation.errors };
    }

    const parentInvestmentId = formData.get("parent_investment_id") as string;
    const startDate = formData.get("start_date") as string;

    const updateData = {
      parent_investment_id: parentInvestmentId && parentInvestmentId !== "none" ? parentInvestmentId : null,
      name: validation.data.name,
      investment_type: validation.data.investment_type,
      amount: validation.data.amount,
      current_value: validation.data.current_value || null,
      transaction_type: validation.data.transaction_type,
      transaction_date: validation.data.transaction_date,
      start_date: startDate || null,
      notes: validation.data.notes || null,
    };

    const { error } = await supabase
      .from("investments")
      .update(updateData)
      .eq("id", investmentId);

    if (error) {
      console.error("Error updating investment:", error);
      return { error: "Failed to update investment. Please try again." };
    }

    // Update reminder for parent capital investments that have monthly payouts
    const hasMonthlyPayout = updateData.notes?.toLowerCase().includes("monthly") ||
                             updateData.notes?.toLowerCase().includes("pay-out") ||
                             updateData.notes?.toLowerCase().includes("payout");

    if (!updateData.parent_investment_id && hasMonthlyPayout) {
      await updateInvestmentPayoutReminder({
        investmentName: updateData.name,
        startDate: updateData.start_date || updateData.transaction_date,
        notes: updateData.notes,
      });
    }

    revalidatePath("/investments");
    revalidatePath("/reminders");
    return { success: true };
  } catch (error) {
    console.error("Unexpected error:", error);
    return { error: "An unexpected error occurred. Please try again." };
  }
}

export async function deleteInvestment(investmentId: string) {
  try {
    const supabase = await createClient();

    // Get investment details before deleting
    const { data: investment } = await supabase
      .from("investments")
      .select("name, parent_investment_id")
      .eq("id", investmentId)
      .single();

    const { error } = await supabase
      .from("investments")
      .delete()
      .eq("id", investmentId);

    if (error) {
      console.error("Error deleting investment:", error);
      return { error: "Failed to delete investment" };
    }

    // Delete associated reminder if it's a parent investment
    if (investment && !investment.parent_investment_id) {
      await deleteInvestmentPayoutReminder(investment.name);
    }

    revalidatePath("/investments");
    revalidatePath("/reminders");
    return { success: true };
  } catch (error) {
    console.error("Unexpected error:", error);
    return { error: "An unexpected error occurred" };
  }
}
