"use server";

import { createClient } from "@/lib/supabase/server";
import { getDaysInMonth } from "date-fns";

interface CreateReminderParams {
  investmentId: string;
  investmentName: string;
  startDate: string;
  durationMonths: number;
  notes?: string | null;
}

/**
 * Adds months while preserving the original day of month.
 * If the target month has fewer days, uses the last day of that month.
 * Example: Jan 29 + 1 month = Feb 28 (in non-leap year), but Mar 29, Apr 29, etc.
 */
function addMonthsPreserveDay(date: Date, months: number): Date {
  const originalDay = date.getDate();
  const result = new Date(date);
  result.setMonth(result.getMonth() + months);

  // Get the number of days in the target month
  const daysInTargetMonth = getDaysInMonth(result);

  // Use the original day, or the last day of the month if original day doesn't exist
  const targetDay = Math.min(originalDay, daysInTargetMonth);
  result.setDate(targetDay);

  return result;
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

    // Calculate next month's payout date from start date (preserving original day)
    const startDateObj = new Date(startDate);
    const nextPayoutDate = addMonthsPreserveDay(startDateObj, 1);

    // Calculate end date based on configurable duration (preserving original day)
    const endDate = addMonthsPreserveDay(startDateObj, durationMonths);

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

    // Find the active (pending) reminder linked to this investment
    const { data: existingReminders } = await supabase
      .from("reminders")
      .select("id, reminder_date")
      .eq("user_id", user.id)
      .eq("investment_id", investmentId)
      .eq("status", "pending")
      .order("reminder_date", { ascending: true })
      .limit(1);

    const existingReminder = existingReminders?.[0];

    if (!existingReminder) {
      // No active reminder found, create a new one
      return createInvestmentPayoutReminder({
        investmentId,
        investmentName,
        startDate,
        durationMonths,
        notes,
      });
    }

    // Calculate updated end date (preserving original day)
    const startDateObj = new Date(startDate);
    const endDate = addMonthsPreserveDay(startDateObj, durationMonths);

    // Update the reminder — preserve existing reminder_date (don't reset the schedule)
    const { error } = await supabase
      .from("reminders")
      .update({
        title: `${investmentName} Payout`,
        description: notes || `Monthly investment payout for ${investmentName}`,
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
