"use server";

import { createClient } from "@/lib/supabase/server";
import { addMonths } from "date-fns";

interface CreateReminderParams {
  investmentId: string;
  investmentName: string;
  startDate: string;
  durationMonths: number;
  notes?: string | null;
}

/**
 * Creates a monthly recurring reminder for investment payouts
 * Uses investment_id FK for reliable linking
 */
export async function createInvestmentPayoutReminder({
  investmentId,
  investmentName,
  startDate,
  durationMonths,
  notes,
}: CreateReminderParams) {
  try {
    const supabase = await createClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      console.error("User not authenticated");
      return { error: "Not authenticated" };
    }

    // Calculate next month's payout date from start date
    const startDateObj = new Date(startDate);
    const nextPayoutDate = addMonths(startDateObj, 1);

    // Calculate end date based on configurable duration
    const endDate = addMonths(startDateObj, durationMonths);

    // Create reminder with investment_id FK
    const reminderData = {
      user_id: user.id,
      investment_id: investmentId,
      title: `${investmentName} Payout`,
      description: notes || `Monthly investment payout for ${investmentName}`,
      reminder_date: nextPayoutDate.toISOString(),
      reminder_type: "investment" as const,
      status: "pending" as const,
      notification_sent: false,
      is_recurring: true,
      recurrence_pattern: "monthly" as const,
      recurrence_end_date: endDate.toISOString(),
      parent_reminder_id: null,
    };

    const { data, error } = await supabase
      .from("reminders")
      .insert(reminderData)
      .select()
      .single();

    if (error) {
      console.error("Error creating investment reminder:", error);
      return { error: error.message };
    }

    return { success: true, reminderId: data.id };
  } catch (error) {
    console.error("Unexpected error creating reminder:", error);
    return { error: "Failed to create reminder" };
  }
}

/**
 * Updates the reminder when investment details change
 * Uses investment_id FK for reliable lookup
 */
export async function updateInvestmentPayoutReminder({
  investmentId,
  investmentName,
  startDate,
  durationMonths,
  notes,
}: CreateReminderParams) {
  try {
    const supabase = await createClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return { error: "Not authenticated" };
    }

    // Find existing reminder by investment_id FK (more reliable than name matching)
    const { data: existingReminder } = await supabase
      .from("reminders")
      .select("id")
      .eq("user_id", user.id)
      .eq("investment_id", investmentId)
      .eq("is_recurring", true)
      .single();

    if (!existingReminder) {
      // No existing reminder, create a new one
      return createInvestmentPayoutReminder({
        investmentId,
        investmentName,
        startDate,
        durationMonths,
        notes,
      });
    }

    // Calculate updated dates
    const startDateObj = new Date(startDate);
    const nextPayoutDate = addMonths(startDateObj, 1);
    const endDate = addMonths(startDateObj, durationMonths);

    // Update the reminder
    const { error } = await supabase
      .from("reminders")
      .update({
        title: `${investmentName} Payout`,
        description: notes || `Monthly investment payout for ${investmentName}`,
        reminder_date: nextPayoutDate.toISOString(),
        recurrence_end_date: endDate.toISOString(),
      })
      .eq("id", existingReminder.id);

    if (error) {
      console.error("Error updating investment reminder:", error);
      return { error: error.message };
    }

    return { success: true };
  } catch (error) {
    console.error("Unexpected error updating reminder:", error);
    return { error: "Failed to update reminder" };
  }
}

/**
 * Deletes the associated reminder when an investment is deleted
 * Uses investment_id FK for reliable deletion
 */
export async function deleteInvestmentPayoutReminder(investmentId: string) {
  try {
    const supabase = await createClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return { error: "Not authenticated" };
    }

    // Delete by investment_id FK (no more name matching!)
    const { error } = await supabase
      .from("reminders")
      .delete()
      .eq("user_id", user.id)
      .eq("investment_id", investmentId);

    if (error) {
      console.error("Error deleting investment reminder:", error);
      return { error: error.message };
    }

    return { success: true };
  } catch (error) {
    console.error("Unexpected error deleting reminder:", error);
    return { error: "Failed to delete reminder" };
  }
}

/**
 * Gets all reminders linked to an investment
 */
export async function getInvestmentReminders(investmentId: string) {
  try {
    const supabase = await createClient();

    const { data, error } = await supabase
      .from("reminders")
      .select("id, title, reminder_date, status")
      .eq("investment_id", investmentId)
      .order("reminder_date", { ascending: true });

    if (error) {
      console.error("Error fetching investment reminders:", error);
      return { error: error.message, data: [] };
    }

    return { success: true, data: data || [] };
  } catch (error) {
    console.error("Unexpected error fetching reminders:", error);
    return { error: "Failed to fetch reminders", data: [] };
  }
}
