"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { Investment, InvestmentStats, InvestmentWithReminders } from "@/types";
import { investmentSchema, quickReturnSchema, validateFormData } from "@/lib/validations";
import {
  createInvestmentPayoutReminder,
  updateInvestmentPayoutReminder,
  deleteInvestmentPayoutReminder,
} from "../utils/auto-reminder";

export async function getInvestments(): Promise<Investment[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("investments")
    .select("*")
    .order("transaction_date", { ascending: false })
    .limit(500);

  if (error) {
    console.error("Error fetching investments:", error.message || error);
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

export async function getInvestmentsWithReminders(): Promise<InvestmentWithReminders[]> {
  const supabase = await createClient();

  // Fetch investments with their linked reminders using Supabase's nested select
  const { data: investments, error: investmentsError } = await supabase
    .from("investments")
    .select("*")
    .is("parent_investment_id", null)
    .order("transaction_date", { ascending: false })
    .limit(500);

  if (investmentsError || !investments) {
    console.error("Error fetching investments:", investmentsError?.message);
    return [];
  }

  // Fetch reminders for all investments
  const investmentIds = investments.map((inv) => inv.id);
  const { data: reminders } = await supabase
    .from("reminders")
    .select("id, title, reminder_date, status, investment_id")
    .in("investment_id", investmentIds);

  // Map reminders to investments
  const remindersByInvestment = new Map<string, typeof reminders>();
  reminders?.forEach((reminder) => {
    if (reminder.investment_id) {
      const existing = remindersByInvestment.get(reminder.investment_id) || [];
      existing.push(reminder);
      remindersByInvestment.set(reminder.investment_id, existing);
    }
  });

  // Combine investments with their reminders
  return investments.map((investment) => ({
    ...investment,
    reminders: remindersByInvestment.get(investment.id) || [],
  }));
}

export async function getParentInvestments(): Promise<Investment[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("investments")
    .select("*")
    .is("parent_investment_id", null)
    .order("transaction_date", { ascending: false })
    .limit(200);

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
    .select("amount, transaction_type, investment_type")
    .limit(1000);

  if (error || !data) {
    if (error) {
      console.error("Error fetching investment stats:", error.message || error);
    }
    return {
      totalInvested: 0,
      currentValue: 0,
      totalReturns: 0,
      returnPercentage: 0,
      byType: [],
    };
  }

  // Simplified calculations:
  // - totalInvested: Sum of all "buy" transactions (capital deployed)
  // - totalReturns: Sum of all "dividend" and "interest" transactions (actual returns received)
  // - currentValue: Same as totalInvested (we're not tracking market value changes)
  let totalInvested = 0;
  let totalReturns = 0;

  // Group by type
  const byTypeMap = new Map<string, { invested: number; returns: number; count: number }>();

  data.forEach((investment) => {
    const amount = Number(investment.amount);

    // Update totals based on transaction type
    if (investment.transaction_type === "buy") {
      totalInvested += amount;
    } else if (investment.transaction_type === "sell") {
      // Selling reduces your invested capital
      totalInvested -= amount;
    } else if (investment.transaction_type === "dividend" || investment.transaction_type === "interest") {
      // These are actual returns received
      totalReturns += amount;
    }

    // Group by type
    const typeData = byTypeMap.get(investment.investment_type) || {
      invested: 0,
      returns: 0,
      count: 0,
    };

    if (investment.transaction_type === "buy") {
      typeData.invested += amount;
      typeData.count += 1;
    } else if (investment.transaction_type === "sell") {
      typeData.invested -= amount;
      typeData.count -= 1;
    } else if (investment.transaction_type === "dividend" || investment.transaction_type === "interest") {
      typeData.returns += amount;
    }

    byTypeMap.set(investment.investment_type, typeData);
  });

  // Return percentage is based on actual returns vs invested capital
  let returnPercentage = 0;
  if (totalInvested > 0) {
    returnPercentage = (totalReturns / totalInvested) * 100;
  }
  // Round to 2 decimal places
  returnPercentage = Math.round(returnPercentage * 100) / 100;

  const byType = Array.from(byTypeMap.entries())
    .map(([type, data]) => ({
      type,
      invested: data.invested,
      currentValue: data.invested, // Same as invested (simplified)
      count: data.count,
    }))
    .filter((item) => item.count > 0);

  return {
    totalInvested,
    currentValue: totalInvested, // Same as invested (simplified)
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
    const autoCreateReminder = formData.get("auto_create_reminder") === "true";
    const reminderDurationMonths = parseInt(formData.get("reminder_duration_months") as string) || 12;

    const investmentData = {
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
      auto_create_reminder: autoCreateReminder,
      reminder_duration_months: reminderDurationMonths,
    };

    // Insert investment and get the created record
    const { data: newInvestment, error } = await supabase
      .from("investments")
      .insert(investmentData)
      .select()
      .single();

    if (error || !newInvestment) {
      console.error("Error creating investment:", error);
      return { error: `Failed to create investment: ${error?.message || "Unknown error"}` };
    }

    // Auto-create reminder if enabled and it's a parent investment
    if (autoCreateReminder && !investmentData.parent_investment_id) {
      const reminderResult = await createInvestmentPayoutReminder({
        investmentId: newInvestment.id,
        investmentName: investmentData.name,
        startDate: investmentData.start_date || investmentData.transaction_date,
        durationMonths: reminderDurationMonths,
        notes: investmentData.notes,
      });

      // Rollback if reminder creation fails
      if (reminderResult.error) {
        await supabase.from("investments").delete().eq("id", newInvestment.id);
        return { error: "Failed to create associated reminder. Investment not created." };
      }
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

    // Auth check
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return { error: "Not authenticated. Please log in again." };
    }

    // Verify ownership before update
    const { data: existingInvestment } = await supabase
      .from("investments")
      .select("id, user_id, name")
      .eq("id", investmentId)
      .single();

    if (!existingInvestment || existingInvestment.user_id !== user.id) {
      return { error: "Investment not found or access denied." };
    }

    // Validate input
    const validation = validateFormData(investmentSchema, formData);
    if (!validation.success) {
      return { fieldErrors: validation.errors };
    }

    const parentInvestmentId = formData.get("parent_investment_id") as string;
    const startDate = formData.get("start_date") as string;
    const autoCreateReminder = formData.get("auto_create_reminder") === "true";
    const reminderDurationMonths = parseInt(formData.get("reminder_duration_months") as string) || 12;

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
      auto_create_reminder: autoCreateReminder,
      reminder_duration_months: reminderDurationMonths,
    };

    const { error } = await supabase.from("investments").update(updateData).eq("id", investmentId);

    if (error) {
      console.error("Error updating investment:", error);
      return { error: "Failed to update investment. Please try again." };
    }

    // Handle reminder updates for parent investments
    if (!updateData.parent_investment_id) {
      if (autoCreateReminder) {
        // Create or update reminder
        await updateInvestmentPayoutReminder({
          investmentId,
          investmentName: updateData.name,
          startDate: updateData.start_date || updateData.transaction_date,
          durationMonths: reminderDurationMonths,
          notes: updateData.notes,
        });
      } else {
        // Delete reminder if auto-create is disabled
        await deleteInvestmentPayoutReminder(investmentId);
      }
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

    // Auth check
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return { error: "Not authenticated. Please log in again." };
    }

    // Verify ownership and get investment details
    const { data: investment } = await supabase
      .from("investments")
      .select("id, user_id, parent_investment_id")
      .eq("id", investmentId)
      .single();

    if (!investment || investment.user_id !== user.id) {
      return { error: "Investment not found or access denied." };
    }

    // Delete associated reminder first (if parent investment)
    if (!investment.parent_investment_id) {
      await deleteInvestmentPayoutReminder(investmentId);
    }

    const { error } = await supabase.from("investments").delete().eq("id", investmentId);

    if (error) {
      console.error("Error deleting investment:", error);
      return { error: "Failed to delete investment" };
    }

    revalidatePath("/investments");
    revalidatePath("/reminders");
    return { success: true };
  } catch (error) {
    console.error("Unexpected error:", error);
    return { error: "An unexpected error occurred" };
  }
}

export async function createQuickReturn(
  parentInvestmentId: string,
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

    // Verify parent investment exists and belongs to user
    const { data: parentInvestment } = await supabase
      .from("investments")
      .select("id, user_id, name, investment_type")
      .eq("id", parentInvestmentId)
      .single();

    if (!parentInvestment || parentInvestment.user_id !== user.id) {
      return { error: "Parent investment not found or access denied." };
    }

    // Set investment_type from parent for validation
    formData.set("investment_type", parentInvestment.investment_type);

    // Validate input
    const validation = validateFormData(quickReturnSchema, formData);
    if (!validation.success) {
      return { fieldErrors: validation.errors };
    }

    // Create child investment
    const investmentData = {
      user_id: user.id,
      parent_investment_id: parentInvestmentId,
      name: `${parentInvestment.name} - ${validation.data.transaction_type.charAt(0).toUpperCase() + validation.data.transaction_type.slice(1)}`,
      investment_type: parentInvestment.investment_type,
      amount: validation.data.amount,
      current_value: null,
      transaction_type: validation.data.transaction_type,
      transaction_date: validation.data.transaction_date,
      start_date: null,
      notes: validation.data.notes || null,
      auto_create_reminder: false,
      reminder_duration_months: 12,
    };

    const { error } = await supabase.from("investments").insert(investmentData);

    if (error) {
      console.error("Error creating return:", error);
      return { error: `Failed to create return: ${error.message}` };
    }

    revalidatePath("/investments");
    return { success: true };
  } catch (error) {
    console.error("Unexpected error:", error);
    return { error: "An unexpected error occurred. Please try again." };
  }
}
