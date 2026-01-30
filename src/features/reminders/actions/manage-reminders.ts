"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { Reminder, ReminderWithInvestment } from "@/types";
import { reminderSchema, validateFormData } from "@/lib/validations";
import { getNextOccurrenceDate, shouldGenerateNextOccurrence } from "../utils/recurrence";

export async function getReminders(): Promise<Reminder[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("reminders")
    .select("*")
    .order("reminder_date", { ascending: true })
    .limit(500);

  if (error) {
    console.error("Error fetching reminders:", error);
    return [];
  }

  return data || [];
}

export async function getRemindersWithInvestments(): Promise<ReminderWithInvestment[]> {
  const supabase = await createClient();

  // Fetch all reminders with limit
  const { data: reminders, error: remindersError } = await supabase
    .from("reminders")
    .select("*")
    .order("reminder_date", { ascending: true })
    .limit(500);

  if (remindersError || !reminders) {
    console.error("Error fetching reminders:", remindersError?.message);
    return [];
  }

  // Get unique investment IDs (excluding null)
  const investmentIds = [...new Set(reminders.filter((r) => r.investment_id).map((r) => r.investment_id))];

  if (investmentIds.length === 0) {
    return reminders.map((r) => ({ ...r, investment: undefined }));
  }

  // Fetch related investments
  const { data: investments } = await supabase
    .from("investments")
    .select("id, name, investment_type, amount")
    .in("id", investmentIds);

  // Map investments by ID
  const investmentMap = new Map(investments?.map((inv) => [inv.id, inv]) || []);

  // Combine reminders with investment data
  return reminders.map((reminder) => ({
    ...reminder,
    investment: reminder.investment_id ? investmentMap.get(reminder.investment_id) : undefined,
  }));
}

export async function getPendingReminders(): Promise<Reminder[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("reminders")
    .select("*")
    .eq("status", "pending")
    .gte("reminder_date", new Date().toISOString())
    .order("reminder_date", { ascending: true })
    .limit(10);

  if (error) {
    console.error("Error fetching pending reminders:", error);
    return [];
  }

  return data || [];
}

export async function getUpcomingRemindersCount(): Promise<number> {
  const supabase = await createClient();

  const { count, error } = await supabase
    .from("reminders")
    .select("*", { count: "exact", head: true })
    .eq("status", "pending")
    .gte("reminder_date", new Date().toISOString());

  if (error) {
    console.error("Error counting reminders:", error);
    return 0;
  }

  return count || 0;
}

export async function createReminder(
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
    const validation = validateFormData(reminderSchema, formData);
    if (!validation.success) {
      return { fieldErrors: validation.errors };
    }

    // Get investment_id from form data
    const investmentId = formData.get("investment_id") as string;

    const reminderData = {
      user_id: user.id,
      investment_id: investmentId && investmentId !== "" && investmentId !== "none" ? investmentId : null,
      title: validation.data.title,
      description: validation.data.description || null,
      reminder_date: new Date(validation.data.reminder_date).toISOString(),
      reminder_type: validation.data.reminder_type,
      status: "pending" as const,
      is_recurring: validation.data.is_recurring,
      recurrence_pattern: validation.data.is_recurring ? validation.data.recurrence_pattern : "none",
      recurrence_end_date:
        validation.data.is_recurring && validation.data.recurrence_end_date
          ? new Date(validation.data.recurrence_end_date).toISOString()
          : null,
      parent_reminder_id: null,
    };

    const { error } = await supabase.from("reminders").insert(reminderData);

    if (error) {
      console.error("Error creating reminder:", error);
      return { error: `Failed to create reminder. Please try again.` };
    }

    revalidatePath("/reminders");
    revalidatePath("/investments");
    return { success: true };
  } catch (error) {
    console.error("Unexpected error:", error);
    return { error: "An unexpected error occurred. Please try again." };
  }
}

export async function updateReminderStatus(reminderId: string, status: "pending" | "completed" | "dismissed") {
  try {
    const supabase = await createClient();

    // Auth check
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return { error: "Not authenticated. Please log in again." };
    }

    // Get the reminder and verify ownership
    const { data: reminder, error: fetchError } = await supabase
      .from("reminders")
      .select("*")
      .eq("id", reminderId)
      .single();

    if (fetchError || !reminder) {
      console.error("Error fetching reminder:", fetchError);
      return { error: "Failed to fetch reminder" };
    }

    if (reminder.user_id !== user.id) {
      return { error: "Reminder not found or access denied." };
    }

    // Update the status
    const { error: updateError } = await supabase.from("reminders").update({ status }).eq("id", reminderId);

    if (updateError) {
      console.error("Error updating reminder:", updateError);
      return { error: "Failed to update reminder" };
    }

    // If completing a recurring reminder, create the next occurrence
    if (status === "completed" && shouldGenerateNextOccurrence(reminder)) {
      const nextDate = getNextOccurrenceDate(reminder);

      if (nextDate) {
        const nextReminderData = {
          user_id: user.id,
          investment_id: reminder.investment_id,
          title: reminder.title,
          description: reminder.description,
          reminder_date: nextDate.toISOString(),
          reminder_type: reminder.reminder_type,
          status: "pending" as const,
          is_recurring: reminder.is_recurring,
          recurrence_pattern: reminder.recurrence_pattern,
          recurrence_end_date: reminder.recurrence_end_date,
          parent_reminder_id: reminder.parent_reminder_id || reminderId,
        };

        const { error: nextReminderError } = await supabase.from("reminders").insert(nextReminderData);
        if (nextReminderError) {
          console.error("Error creating next recurring reminder:", nextReminderError);
          // Don't fail the whole operation - the current reminder is already completed
        }
      }
    }

    revalidatePath("/reminders");
    revalidatePath("/investments");
    return { success: true };
  } catch (error) {
    console.error("Unexpected error:", error);
    return { error: "An unexpected error occurred" };
  }
}

export async function deleteReminder(reminderId: string) {
  try {
    const supabase = await createClient();

    // Auth check
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return { error: "Not authenticated. Please log in again." };
    }

    // Verify ownership before delete
    const { data: reminder } = await supabase.from("reminders").select("user_id").eq("id", reminderId).single();

    if (!reminder || reminder.user_id !== user.id) {
      return { error: "Reminder not found or access denied." };
    }

    const { error } = await supabase.from("reminders").delete().eq("id", reminderId);

    if (error) {
      console.error("Error deleting reminder:", error);
      return { error: "Failed to delete reminder" };
    }

    revalidatePath("/reminders");
    revalidatePath("/investments");
    return { success: true };
  } catch (error) {
    console.error("Unexpected error:", error);
    return { error: "An unexpected error occurred" };
  }
}

export async function updateReminder(
  reminderId: string,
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
    const { data: existingReminder } = await supabase.from("reminders").select("user_id").eq("id", reminderId).single();

    if (!existingReminder || existingReminder.user_id !== user.id) {
      return { error: "Reminder not found or access denied." };
    }

    // Validate input
    const validation = validateFormData(reminderSchema, formData);
    if (!validation.success) {
      return { fieldErrors: validation.errors };
    }

    // Get investment_id from form data
    const investmentId = formData.get("investment_id") as string;

    const updateData = {
      investment_id: investmentId && investmentId !== "" && investmentId !== "none" ? investmentId : null,
      title: validation.data.title,
      description: validation.data.description || null,
      reminder_date: new Date(validation.data.reminder_date).toISOString(),
      reminder_type: validation.data.reminder_type,
      is_recurring: validation.data.is_recurring,
      recurrence_pattern: validation.data.is_recurring ? validation.data.recurrence_pattern : "none",
      recurrence_end_date:
        validation.data.is_recurring && validation.data.recurrence_end_date
          ? new Date(validation.data.recurrence_end_date).toISOString()
          : null,
    };

    const { error } = await supabase.from("reminders").update(updateData).eq("id", reminderId);

    if (error) {
      console.error("Error updating reminder:", error);
      return { error: "Failed to update reminder. Please try again." };
    }

    revalidatePath("/reminders");
    revalidatePath("/investments");
    return { success: true };
  } catch (error) {
    console.error("Unexpected error:", error);
    return { error: "An unexpected error occurred. Please try again." };
  }
}
