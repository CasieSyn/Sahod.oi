import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function deleteRecords() {
  // Find and delete records matching the criteria
  const { data: records, error: fetchError } = await supabase
    .from("pay_records")
    .select("id, amount, date, description, category:categories(name)")
    .eq("date", "2026-01-31")
    .eq("type", "deduction")
    .in("amount", [4143.97, 2071.98]);

  if (fetchError) {
    console.error("Error fetching records:", fetchError);
    return;
  }

  console.log("Found records to delete:", records);

  if (records && records.length > 0) {
    const ids = records.map((r) => r.id);

    const { error: deleteError } = await supabase
      .from("pay_records")
      .delete()
      .in("id", ids);

    if (deleteError) {
      console.error("Error deleting records:", deleteError);
    } else {
      console.log(`Successfully deleted ${ids.length} records`);
    }
  } else {
    console.log("No matching records found");
  }
}

deleteRecords();
