"use client";

import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { closeDrillDown } from "@/store/dashboardSlice";

/**
 * Lightweight overlay showing contextual metrics after a chart interaction.
 */
export function DrillDownModal() {
  const drillDown = useAppSelector((s) => s.dashboard.drillDown);
  const dispatch = useAppDispatch();

  if (!drillDown) return null;

  const title =
    drillDown.chart === "revenue"
      ? "Revenue detail"
      : drillDown.chart === "category"
        ? "Category detail"
        : "Traffic detail";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="drill-title"
      onClick={() => dispatch(closeDrillDown())}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-[var(--card-border)] bg-[var(--card)] p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="drill-title" className="text-lg font-semibold text-[var(--foreground)]">
              {title}
            </h2>
            <p className="mt-2 text-sm text-[var(--muted)]">
              Selected segment:{" "}
              <span className="font-medium text-[var(--foreground)]">
                {drillDown.label}
              </span>
            </p>
          </div>
          <button
            type="button"
            className="rounded-lg border border-[var(--card-border)] px-2 py-1 text-sm text-[var(--foreground)] hover:bg-zinc-100 dark:hover:bg-slate-800"
            onClick={() => dispatch(closeDrillDown())}
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        <dl className="mt-6 space-y-3 text-sm">
          <div className="flex justify-between gap-4">
            <dt className="text-[var(--muted)]">Metric value</dt>
            <dd className="font-mono font-semibold text-[var(--foreground)]">
              {drillDown.chart === "traffic"
                ? `${drillDown.value}% share`
                : new Intl.NumberFormat("en-US", {
                    style: "currency",
                    currency: "USD",
                    maximumFractionDigits: 0,
                  }).format(drillDown.value)}
            </dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-[var(--muted)]">Suggested action</dt>
            <dd className="text-right text-[var(--foreground)]">
              Compare this segment against filters in the toolbar and export CSV
              for offline analysis.
            </dd>
          </div>
        </dl>
      </div>
    </div>
  );
}
