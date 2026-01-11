"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function syncLinkedDates() {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/login");
  }

  // Get all records with a parent_record_id
  const { data: linkedRecords, error: linkedError } = await supabase
    .from("pay_records")
    .select("id, parent_record_id")
    .eq("user_id", user.id)
    .not("parent_record_id", "is", null);

  if (linkedError) {
    return { error: "Failed to fetch linked records" };
  }

  if (!linkedRecords || linkedRecords.length === 0) {
    return { success: true, message: "No linked records to update" };
  }

  // Get unique parent IDs
  const parentIds = [...new Set(linkedRecords.map((r) => r.parent_record_id))];

  // Fetch parent records to get their dates
  const { data: parentRecords, error: parentError } = await supabase
    .from("pay_records")
    .select("id, date")
    .in("id", parentIds);

  if (parentError) {
    return { error: "Failed to fetch parent records" };
  }

  // Create a map of parent ID to date
  const parentDateMap = new Map<string, string>();
  parentRecords?.forEach((parent) => {
    parentDateMap.set(parent.id, parent.date);
  });

  // Update each linked record with its parent's date
  let updatedCount = 0;
  for (const record of linkedRecords) {
    const parentDate = parentDateMap.get(record.parent_record_id!);
    if (parentDate) {
      const { error: updateError } = await supabase
        .from("pay_records")
        .update({ date: parentDate, updated_at: new Date().toISOString() })
        .eq("id", record.id)
        .eq("user_id", user.id);

      if (!updateError) {
        updatedCount++;
      }
    }
  }

  revalidatePath("/records");
  revalidatePath("/dashboard");

  return {
    success: true,
    message: `Updated ${updatedCount} of ${linkedRecords.length} linked records`,
  };
}
