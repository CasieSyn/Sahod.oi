"use server";

import { createClient } from "@/lib/supabase/server";
import { addMonths, format } from "date-fns";

interface CreateReminderParams {
  investmentName: string;
  startDate: string; // Date when investment started (for payout schedule)
  notes?: string | null;
}

/**
 * Automatically creates a monthly recurring reminder for investment payouts
 * This is called when a new parent investment is created
 */
export async function createInvestmentPayoutReminder({
  investmentName,
  startDate,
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
    const nextPayoutDate = addMonths(new Date(startDate), 1);

    // Calculate end date (1 year from start date by default)
    const endDate = addMonths(new Date(startDate), 12);

    // Create reminder
    const reminderData = {
      user_id: user.id,
      title: investmentName,
      description: notes || `Monthly investment payout`,
      reminder_date: format(nextPayoutDate, "yyyy-MM-dd"),
      reminder_type: "custom" as const,
      status: "pending" as const,
      notification_sent: false,
      is_recurring: true,
      recurrence_pattern: "monthly" as const,
      recurrence_end_date: format(endDate, "yyyy-MM-dd"),
      parent_reminder_id: null,
    };

    const { error } = await supabase.from("reminders").insert(reminderData);

    if (error) {
      console.error("Error creating investment reminder:", error);
      return { error: error.message };
    }

    return { success: true };
  } catch (error) {
    console.error("Unexpected error creating reminder:", error);
    return { error: "Failed to create reminder" };
  }
}

/**
 * Updates the reminder when investment details change
 */
export async function updateInvestmentPayoutReminder({
  investmentName,
  startDate,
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

    // Find existing reminder for this investment
    const { data: existingReminder } = await supabase
      .from("reminders")
      .select("id")
      .eq("user_id", user.id)
      .eq("title", investmentName)
      .eq("is_recurring", true)
      .single();

    if (!existingReminder) {
      // No existing reminder, create a new one
      return createInvestmentPayoutReminder({ investmentName, startDate, notes });
    }

    // Calculate next month's payout date from start date
    const nextPayoutDate = addMonths(new Date(startDate), 1);

    // Update the reminder
    const { error } = await supabase
      .from("reminders")
      .update({
        description: notes || `Monthly investment payout`,
        reminder_date: format(nextPayoutDate, "yyyy-MM-dd"),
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
 */
export async function deleteInvestmentPayoutReminder(investmentName: string) {
  try {
    const supabase = await createClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return { error: "Not authenticated" };
    }

    const { error } = await supabase
      .from("reminders")
      .delete()
      .eq("user_id", user.id)
      .eq("title", investmentName);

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
