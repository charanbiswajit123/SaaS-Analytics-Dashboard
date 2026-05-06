"use client";

import type { TransactionRow } from "@/types/dashboard";

type Props = {
  rows: TransactionRow[];
  disabled?: boolean;
};

function toCsv(rows: TransactionRow[]): string {
  const headers = [
    "id",
    "date",
    "customer",
    "amount",
    "region",
    "category",
    "status",
  ];
  const escape = (v: string | number) =>
    `"${String(v).replace(/"/g, '""')}"`;
  const lines = [
    headers.join(","),
    ...rows.map((r) =>
      [
        r.id,
        r.date,
        r.customer,
        r.amount,
        r.region,
        r.category,
        r.status,
      ].map(escape).join(","),
    ),
  ];
  return lines.join("\n");
}

/**
 * Optional CSV export for the currently loaded transaction slice (respects API filters).
 */
export function ExportCsvButton({ rows, disabled }: Props) {
  function handleClick() {
    const csv = toCsv(rows);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `transactions-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <button
      type="button"
      className="rounded-lg border border-[var(--card-border)] px-3 py-2 text-sm font-medium text-[var(--foreground)] hover:bg-zinc-100 disabled:opacity-40 dark:hover:bg-slate-800"
      onClick={handleClick}
      disabled={disabled || rows.length === 0}
    >
      Export CSV
    </button>
  );
}
