"use client";

import { useCallback } from "react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  loadDashboard,
  resetFilters,
  setFilters,
} from "@/store/dashboardSlice";
import type { DatePreset } from "@/types/dashboard";

const REGIONS = [
  { value: "all", label: "All regions" },
  { value: "North America", label: "North America" },
  { value: "Europe", label: "Europe" },
  { value: "APAC", label: "APAC" },
  { value: "LATAM", label: "LATAM" },
];

const CATEGORIES = [
  { value: "all", label: "All categories" },
  { value: "Electronics", label: "Electronics" },
  { value: "Apparel", label: "Apparel" },
  { value: "Home", label: "Home" },
  { value: "Beauty", label: "Beauty" },
  { value: "Sports", label: "Sports" },
];

/**
 * Filter bar: date presets / custom range and categorical slicers. Dispatches Redux updates then reloads data.
 */
export function Filters() {
  const dispatch = useAppDispatch();
  const filters = useAppSelector((s) => s.dashboard.filters);
  const loading = useAppSelector((s) => s.dashboard.loading);

  const refresh = useCallback(() => {
    dispatch(loadDashboard(filters));
  }, [dispatch, filters]);

  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-[var(--card-border)] bg-[var(--card)] p-4 shadow-sm md:flex-row md:flex-wrap md:items-end md:justify-between">
      <div className="flex flex-wrap gap-3">
        <label className="flex flex-col gap-1 text-xs font-medium uppercase tracking-wide text-[var(--muted)]">
          Range
          <select
            className="min-w-[140px] rounded-lg border border-[var(--card-border)] bg-[var(--card)] px-3 py-2 text-sm text-[var(--foreground)] focus:outline-none focus:ring-2 focus:ring-sky-500/40"
            value={filters.datePreset}
            disabled={loading}
            onChange={(e) => {
              const datePreset = e.target.value as DatePreset;
              const next = {
                ...filters,
                datePreset,
                customStart:
                  datePreset === "custom" ? filters.customStart : null,
                customEnd:
                  datePreset === "custom" ? filters.customEnd : null,
              };
              dispatch(setFilters(next));
              dispatch(loadDashboard(next));
            }}
          >
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="custom">Custom</option>
          </select>
        </label>

        {filters.datePreset === "custom" && (
          <>
            <label className="flex flex-col gap-1 text-xs font-medium uppercase tracking-wide text-[var(--muted)]">
              Start
              <input
                type="date"
                className="rounded-lg border border-[var(--card-border)] bg-[var(--card)] px-3 py-2 text-sm text-[var(--foreground)] focus:outline-none focus:ring-2 focus:ring-sky-500/40"
                value={filters.customStart ?? ""}
                disabled={loading}
                onChange={(e) =>
                  dispatch(
                    setFilters({ customStart: e.target.value || null }),
                  )
                }
                onBlur={() =>
                  dispatch(
                    loadDashboard({
                      ...filters,
                      customStart: filters.customStart,
                      customEnd: filters.customEnd,
                    }),
                  )
                }
              />
            </label>
            <label className="flex flex-col gap-1 text-xs font-medium uppercase tracking-wide text-[var(--muted)]">
              End
              <input
                type="date"
                className="rounded-lg border border-[var(--card-border)] bg-[var(--card)] px-3 py-2 text-sm text-[var(--foreground)] focus:outline-none focus:ring-2 focus:ring-sky-500/40"
                value={filters.customEnd ?? ""}
                disabled={loading}
                onChange={(e) =>
                  dispatch(setFilters({ customEnd: e.target.value || null }))
                }
                onBlur={() =>
                  dispatch(
                    loadDashboard({
                      ...filters,
                      customStart: filters.customStart,
                      customEnd: filters.customEnd,
                    }),
                  )
                }
              />
            </label>
          </>
        )}

        <label className="flex flex-col gap-1 text-xs font-medium uppercase tracking-wide text-[var(--muted)]">
          Region
          <select
            className="min-w-[160px] rounded-lg border border-[var(--card-border)] bg-[var(--card)] px-3 py-2 text-sm text-[var(--foreground)] focus:outline-none focus:ring-2 focus:ring-sky-500/40"
            value={filters.region}
            disabled={loading}
            onChange={(e) => {
              const region = e.target.value;
              dispatch(setFilters({ region }));
              dispatch(loadDashboard({ ...filters, region }));
            }}
          >
            {REGIONS.map((r) => (
              <option key={r.value} value={r.value}>
                {r.label}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1 text-xs font-medium uppercase tracking-wide text-[var(--muted)]">
          Category
          <select
            className="min-w-[160px] rounded-lg border border-[var(--card-border)] bg-[var(--card)] px-3 py-2 text-sm text-[var(--foreground)] focus:outline-none focus:ring-2 focus:ring-sky-500/40"
            value={filters.category}
            disabled={loading}
            onChange={(e) => {
              const category = e.target.value;
              dispatch(setFilters({ category }));
              dispatch(loadDashboard({ ...filters, category }));
            }}
          >
            {CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className="rounded-lg border border-[var(--card-border)] px-4 py-2 text-sm font-medium text-[var(--foreground)] hover:bg-zinc-100 dark:hover:bg-slate-800"
          onClick={() => {
            dispatch(resetFilters());
            dispatch(loadDashboard(initialFiltersSnapshot()));
          }}
          disabled={loading}
        >
          Reset
        </button>
        <button
          type="button"
          className="rounded-lg bg-sky-600 px-4 py-2 text-sm font-medium text-white shadow hover:bg-sky-500 disabled:opacity-50"
          onClick={refresh}
          disabled={loading}
        >
          Refresh
        </button>
      </div>
    </div>
  );
}

/** Mirrors `initialFilters` from the slice for reset without importing slice internals. */
function initialFiltersSnapshot() {
  return {
    datePreset: "7d" as const,
    customStart: null as string | null,
    customEnd: null as string | null,
    region: "all",
    category: "all",
  };
}
