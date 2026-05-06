"use client";

import dynamic from "next/dynamic";
import { useEffect } from "react";
import {
  clearError,
  loadDashboard,
  openDrillDown,
} from "@/store/dashboardSlice";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { useResolvedTheme } from "@/hooks/useResolvedTheme";
import { ChartErrorBoundary } from "@/components/ChartErrorBoundary";
import { ChartsSkeleton } from "@/components/ChartsSkeleton";
import { DashboardSkeleton } from "@/components/DashboardSkeleton";
import { DataTable } from "@/components/DataTable";
import { DrillDownModal } from "@/components/DrillDownModal";
import { ExportCsvButton } from "@/components/ExportCsvButton";
import { Filters } from "@/components/Filters";
import { KPIBox } from "@/components/KPIBox";
import { ThemeToggle } from "@/components/ThemeToggle";

const LazyCharts = dynamic(
  () =>
    import("@/components/Chart").then((m) => ({
      default: m.DashboardCharts,
    })),
  {
    ssr: false,
    loading: () => <ChartsSkeleton />,
  },
);

/**
 * Client boundary: Redux-driven data fetching, polling, theme-aware charts, and drill-down UX.
 */
export function DashboardClient() {
  const dispatch = useAppDispatch();
  const filters = useAppSelector((s) => s.dashboard.filters);
  const data = useAppSelector((s) => s.dashboard.data);
  const loading = useAppSelector((s) => s.dashboard.loading);
  const error = useAppSelector((s) => s.dashboard.error);
  const themeMode = useAppSelector((s) => s.dashboard.theme);
  const lastPollAt = useAppSelector((s) => s.dashboard.lastPollAt);
  const resolvedTheme = useResolvedTheme(themeMode);

  useEffect(() => {
    dispatch(loadDashboard(filters));
  }, [dispatch, filters]);

  useEffect(() => {
    const id = window.setInterval(() => {
      dispatch(loadDashboard(filters));
    }, 30000);
    return () => window.clearInterval(id);
  }, [dispatch, filters]);

  const initialLoading = loading && !data;

  if (initialLoading) {
    return <DashboardSkeleton />;
  }

  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--foreground)]">
      <header className="border-b border-[var(--card-border)] bg-[var(--card)]/80 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-sky-600 dark:text-sky-400">
              SaaS Analytics
            </p>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Dashboard overview
            </h1>
            <p className="mt-1 text-sm text-[var(--muted)]">
              Revenue, engagement, and conversion signals — refreshed automatically every 30s.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <ThemeToggle />
            <ExportCsvButton rows={data?.transactions ?? []} disabled={loading} />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-8">
        {error && (
          <div
            className="flex flex-col gap-3 rounded-2xl border border-amber-500/40 bg-amber-500/10 p-4 text-sm text-amber-900 dark:text-amber-100 sm:flex-row sm:items-center sm:justify-between"
            role="alert"
          >
            <span>{error}</span>
            <button
              type="button"
              className="rounded-lg bg-amber-600 px-3 py-1.5 text-white hover:bg-amber-500"
              onClick={() => {
                dispatch(clearError());
                dispatch(loadDashboard(filters));
              }}
            >
              Retry
            </button>
          </div>
        )}

        <Filters />

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--muted)]">
          <span>
            Last updated:{" "}
            {data?.updatedAt
              ? new Date(data.updatedAt).toLocaleString()
              : "—"}
          </span>
          <span>
            Last poll:{" "}
            {lastPollAt ? new Date(lastPollAt).toLocaleTimeString() : "—"}
          </span>
        </div>

        <section className="grid gap-4 md:grid-cols-3">
          {data?.kpis.map((k) => (
            <KPIBox
              key={k.id}
              title={k.label}
              value={k.formatted}
              trendPercent={k.trendPercent}
              trendDirection={k.trendDirection}
            />
          ))}
        </section>

        <ChartErrorBoundary>
          {data ? (
            <LazyCharts
              revenueOverTime={data.revenueOverTime}
              salesByCategory={data.salesByCategory}
              trafficSources={data.trafficSources}
              theme={resolvedTheme}
              onLineClick={(label, value) =>
                dispatch(
                  openDrillDown({
                    chart: "revenue",
                    label,
                    value,
                  }),
                )
              }
              onBarClick={(label, value) =>
                dispatch(
                  openDrillDown({
                    chart: "category",
                    label,
                    value,
                  }),
                )
              }
              onPieClick={(label, value) =>
                dispatch(
                  openDrillDown({
                    chart: "traffic",
                    label,
                    value,
                  }),
                )
              }
            />
          ) : null}
        </ChartErrorBoundary>

        <DataTable
          rows={data?.transactions ?? []}
          loading={loading && !data}
        />
      </main>

      <DrillDownModal />
    </div>
  );
}
