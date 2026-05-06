"use client";

import { useMemo, useState } from "react";
import type { TransactionRow } from "@/types/dashboard";

type SortKey = keyof TransactionRow;
type SortDir = "asc" | "desc";

type DataTableProps = {
  rows: TransactionRow[];
  loading?: boolean;
};

/**
 * Client-only table: search, sort, and pagination keep DOM updates local while data comes from Redux.
 */
export function DataTable({ rows, loading }: DataTableProps) {
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(0);
  const pageSize = 8;
  const [sort, setSort] = useState<{ key: SortKey; dir: SortDir }>({
    key: "date",
    dir: "desc",
  });

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((r) =>
      [r.id, r.customer, r.region, r.category, r.status, r.date]
        .join(" ")
        .toLowerCase()
        .includes(q),
    );
  }, [rows, query]);

  const sorted = useMemo(() => {
    const copy = [...filtered];
    copy.sort((a, b) => {
      const key = sort.key;
      const av =
        key === "amount"
          ? a.amount
          : String(a[key as keyof TransactionRow]);
      const bv =
        key === "amount"
          ? b.amount
          : String(b[key as keyof TransactionRow]);
      if (typeof av === "number" && typeof bv === "number") {
        return sort.dir === "asc" ? av - bv : bv - av;
      }
      return sort.dir === "asc"
        ? String(av).localeCompare(String(bv))
        : String(bv).localeCompare(String(av));
    });
    return copy;
  }, [filtered, sort]);

  const pageCount = Math.max(1, Math.ceil(sorted.length / pageSize));
  const currentPage = Math.min(page, pageCount - 1);
  const pageRows = sorted.slice(
    currentPage * pageSize,
    currentPage * pageSize + pageSize,
  );

  function toggleSort(key: SortKey) {
    setSort((prev) =>
      prev.key === key
        ? { key, dir: prev.dir === "asc" ? "desc" : "asc" }
        : { key, dir: "desc" },
    );
    setPage(0);
  }

  return (
    <div className="rounded-2xl border border-[var(--card-border)] bg-[var(--card)] p-4 shadow-sm">
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h3 className="text-sm font-semibold text-[var(--foreground)]">
          Transactions
        </h3>
        <input
          type="search"
          placeholder="Search transactions..."
          className="w-full rounded-lg border border-[var(--card-border)] bg-[var(--card)] px-3 py-2 text-sm text-[var(--foreground)] placeholder:text-[var(--muted)] focus:outline-none focus:ring-2 focus:ring-sky-500/40 sm:max-w-xs"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setPage(0);
          }}
          disabled={loading}
        />
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-[var(--card-border)] text-[var(--muted)]">
              <Th
                label="Date"
                active={sort.key === "date"}
                dir={sort.key === "date" ? sort.dir : undefined}
                onClick={() => toggleSort("date")}
              />
              <Th
                label="Customer"
                active={sort.key === "customer"}
                dir={sort.key === "customer" ? sort.dir : undefined}
                onClick={() => toggleSort("customer")}
              />
              <Th
                label="Region"
                active={sort.key === "region"}
                dir={sort.key === "region" ? sort.dir : undefined}
                onClick={() => toggleSort("region")}
              />
              <Th
                label="Category"
                active={sort.key === "category"}
                dir={sort.key === "category" ? sort.dir : undefined}
                onClick={() => toggleSort("category")}
              />
              <Th
                label="Amount"
                align="right"
                active={sort.key === "amount"}
                dir={sort.key === "amount" ? sort.dir : undefined}
                onClick={() => toggleSort("amount")}
              />
              <Th
                label="Status"
                active={sort.key === "status"}
                dir={sort.key === "status" ? sort.dir : undefined}
                onClick={() => toggleSort("status")}
              />
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={6} className="py-12 text-center text-[var(--muted)]">
                  Loading…
                </td>
              </tr>
            ) : pageRows.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-12 text-center text-[var(--muted)]">
                  No rows match your filters.
                </td>
              </tr>
            ) : (
              pageRows.map((r) => (
                <tr
                  key={r.id}
                  className="border-b border-[var(--card-border)]/60 hover:bg-zinc-50/80 dark:hover:bg-slate-800/50"
                >
                  <td className="py-2 pr-3 font-mono text-xs text-[var(--muted)]">
                    {r.date}
                  </td>
                  <td className="py-2 pr-3">{r.customer}</td>
                  <td className="py-2 pr-3">{r.region}</td>
                  <td className="py-2 pr-3">{r.category}</td>
                  <td className="py-2 pr-3 text-right font-medium tabular-nums">
                    {new Intl.NumberFormat("en-US", {
                      style: "currency",
                      currency: "USD",
                    }).format(r.amount)}
                  </td>
                  <td className="py-2">
                    <span
                      className={
                        r.status === "completed"
                          ? "rounded-full bg-emerald-500/15 px-2 py-0.5 text-xs text-emerald-700 dark:text-emerald-300"
                          : r.status === "pending"
                            ? "rounded-full bg-amber-500/15 px-2 py-0.5 text-xs text-amber-800 dark:text-amber-200"
                            : "rounded-full bg-rose-500/15 px-2 py-0.5 text-xs text-rose-700 dark:text-rose-300"
                      }
                    >
                      {r.status}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="mt-4 flex flex-col items-center justify-between gap-3 text-sm text-[var(--muted)] sm:flex-row">
        <span>
          {sorted.length === 0
            ? "0 rows"
            : `${currentPage * pageSize + 1}–${Math.min(
                (currentPage + 1) * pageSize,
                sorted.length,
              )} of ${sorted.length}`}
        </span>
        <div className="flex gap-2">
          <button
            type="button"
            className="rounded-lg border border-[var(--card-border)] px-3 py-1 text-[var(--foreground)] disabled:opacity-40"
            disabled={currentPage <= 0 || loading}
            onClick={() => setPage((p) => Math.max(0, p - 1))}
          >
            Previous
          </button>
          <button
            type="button"
            className="rounded-lg border border-[var(--card-border)] px-3 py-1 text-[var(--foreground)] disabled:opacity-40"
            disabled={currentPage >= pageCount - 1 || loading}
            onClick={() => setPage((p) => Math.min(pageCount - 1, p + 1))}
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}

function Th({
  label,
  onClick,
  active,
  dir,
  align,
}: {
  label: string;
  onClick: () => void;
  active?: boolean;
  dir?: SortDir;
  align?: "right";
}) {
  return (
    <th className={`py-2 pr-3 font-medium ${align === "right" ? "text-right" : ""}`}>
      <button
        type="button"
        className={`inline-flex items-center gap-1 hover:text-[var(--foreground)] ${
          active ? "text-[var(--foreground)]" : ""
        }`}
        onClick={onClick}
      >
        {label}
        {active && (dir === "asc" ? "↑" : "↓")}
      </button>
    </th>
  );
}
