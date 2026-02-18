import { format } from "date-fns";
import type { Investment } from "@/types";

export async function exportInvestmentsToExcel(investments: Investment[]) {
  const XLSX = await import("xlsx");

  const rows: Record<string, string | number>[] = [];

  investments.forEach((inv) => {
    rows.push({
      Name: inv.name,
      Type: inv.investment_type,
      Transaction: inv.transaction_type,
      Amount: Number(inv.amount),
      Date: format(new Date(inv.transaction_date), "MMM d, yyyy"),
      Notes: inv.notes || "",
      Role: "Parent",
    });

    inv.children?.forEach((child) => {
      rows.push({
        Name: child.name,
        Type: child.investment_type,
        Transaction: child.transaction_type,
        Amount: Number(child.amount),
        Date: format(new Date(child.transaction_date), "MMM d, yyyy"),
        Notes: child.notes || "",
        Role: "Return",
      });
    });
  });

  if (rows.length === 0) return;

  const worksheet = XLSX.utils.json_to_sheet(rows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Investments");

  const colWidths = Object.keys(rows[0]).map((key) => ({
    wch: Math.max(key.length, ...rows.map((r) => String(r[key] || "").length)) + 2,
  }));
  worksheet["!cols"] = colWidths;

  XLSX.writeFile(workbook, `investments-${format(new Date(), "yyyy-MM-dd")}.xlsx`);
}
