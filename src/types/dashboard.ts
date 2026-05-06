/**
 * Shared types for the analytics dashboard: filters, KPIs, chart payloads, and API contracts.
 */

export type DatePreset = "7d" | "30d" | "custom";

export type DashboardFilters = {
  datePreset: DatePreset;
  /** ISO date strings (yyyy-mm-dd) when preset is custom */
  customStart: string | null;
  customEnd: string | null;
  region: string;
  category: string;
};

export type TrendDirection = "up" | "down" | "flat";

export type KpiMetric = {
  id: string;
  label: string;
  value: number;
  formatted: string;
  /** Percentage change vs previous period (simulated) */
  trendPercent: number;
  trendDirection: TrendDirection;
};

export type RevenuePoint = { date: string; revenue: number };

export type CategorySale = { category: string; sales: number };

export type TrafficSlice = { source: string; percent: number; sessions: number };

export type TransactionRow = {
  id: string;
  date: string;
  customer: string;
  amount: number;
  region: string;
  category: string;
  status: "completed" | "pending" | "refunded";
};

export type DashboardPayload = {
  kpis: KpiMetric[];
  revenueOverTime: RevenuePoint[];
  salesByCategory: CategorySale[];
  trafficSources: TrafficSlice[];
  transactions: TransactionRow[];
  /** Server clock for simulated real-time freshness */
  updatedAt: string;
};

export type ThemeMode = "light" | "dark" | "system";

export type DrillDownContext =
  | { chart: "revenue"; label: string; value: number }
  | { chart: "category"; label: string; value: number }
  | { chart: "traffic"; label: string; value: number };
