import { addWeeks, addMonths, addYears, isBefore, isAfter, parseISO, format } from "date-fns";
import type { Reminder } from "@/types";

export function calculateNextOccurrence(
  currentDate: Date,
  pattern: "weekly" | "monthly" | "yearly"
): Date {
  switch (pattern) {
    case "weekly":
      return addWeeks(currentDate, 1);
    case "monthly":
      return addMonths(currentDate, 1);
    case "yearly":
      return addYears(currentDate, 1);
    default:
      return currentDate;
  }
}

export function shouldGenerateNextOccurrence(reminder: Reminder): boolean {
  if (!reminder.is_recurring || reminder.recurrence_pattern === "none" || !reminder.recurrence_pattern) {
    return false;
  }

  // Check if the next occurrence would be before the end date
  if (reminder.recurrence_end_date) {
    const nextDate = calculateNextOccurrence(parseISO(reminder.reminder_date), reminder.recurrence_pattern);
    const endDate = parseISO(reminder.recurrence_end_date);
    if (isAfter(nextDate, endDate)) {
      return false;
    }
  }

  return true;
}

export function getNextOccurrenceDate(reminder: Reminder): Date | null {
  if (!reminder.is_recurring || !reminder.recurrence_pattern || reminder.recurrence_pattern === "none") {
    return null;
  }

  const currentDate = parseISO(reminder.reminder_date);
  const nextDate = calculateNextOccurrence(currentDate, reminder.recurrence_pattern);

  // Check if next occurrence is before end date
  if (reminder.recurrence_end_date) {
    const endDate = parseISO(reminder.recurrence_end_date);
    if (isAfter(nextDate, endDate)) {
      return null;
    }
  }

  return nextDate;
}

export function generateRecurrenceDescription(
  pattern: "none" | "weekly" | "monthly" | "yearly" | null,
  endDate?: string | null
): string {
  if (!pattern || pattern === "none") {
    return "Does not repeat";
  }

  let description = "";
  switch (pattern) {
    case "weekly":
      description = "Repeats weekly";
      break;
    case "monthly":
      description = "Repeats monthly";
      break;
    case "yearly":
      description = "Repeats yearly";
      break;
  }

  if (endDate) {
    const end = parseISO(endDate);
    description += ` until ${format(end, "MMM d, yyyy")}`;
  }

  return description;
}

export function getRecurrenceCount(
  startDate: Date,
  endDate: Date | null,
  pattern: "weekly" | "monthly" | "yearly"
): number {
  if (!endDate) {
    return Infinity;
  }

  let count = 0;
  let currentDate = new Date(startDate);

  while (isBefore(currentDate, endDate) || currentDate.getTime() === endDate.getTime()) {
    count++;
    currentDate = calculateNextOccurrence(currentDate, pattern);
  }

  return count;
}
