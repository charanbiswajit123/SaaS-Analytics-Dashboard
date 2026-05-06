"use client";

import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Filler,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip,
  type ChartOptions,
  type TooltipItem,
} from "chart.js";
import { Bar, Line, Pie } from "react-chartjs-2";
import type {
  CategorySale,
  RevenuePoint,
  TrafficSlice,
} from "@/types/dashboard";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Filler,
  Tooltip,
  Legend,
);

type DashboardChartsProps = {
  revenueOverTime: RevenuePoint[];
  salesByCategory: CategorySale[];
  trafficSources: TrafficSlice[];
  theme: "light" | "dark";
  onLineClick?: (label: string, value: number) => void;
  onBarClick?: (label: string, value: number) => void;
  onPieClick?: (label: string, value: number) => void;
};

function chartColors(theme: "light" | "dark") {
  const tick = theme === "dark" ? "#94a3b8" : "#64748b";
  const grid = theme === "dark" ? "#1e293b" : "#e2e8f0";
  const text = theme === "dark" ? "#f1f5f9" : "#0f172a";
  return { tick, grid, text };
}

function basePlugins(
  theme: "light" | "dark",
  tick: string,
  grid: string,
  text: string,
) {
  return {
    legend: {
      labels: { color: text },
    },
    tooltip: {
      backgroundColor: theme === "dark" ? "#0f172a" : "#ffffff",
      titleColor: text,
      bodyColor: tick,
      borderColor: grid,
      borderWidth: 1,
    },
  };
}

/**
 * Chart.js trio wired for responsiveness and theme-aware axes. Click handlers power drill-down flows.
 */
export function DashboardCharts({
  revenueOverTime,
  salesByCategory,
  trafficSources,
  theme,
  onLineClick,
  onBarClick,
  onPieClick,
}: DashboardChartsProps) {
  const { tick, grid, text } = chartColors(theme);
  const plugins = basePlugins(theme, tick, grid, text);

  const lineData = {
    labels: revenueOverTime.map((p) => p.date.slice(5)),
    datasets: [
      {
        label: "Revenue",
        data: revenueOverTime.map((p) => p.revenue),
        borderColor: "#38bdf8",
        backgroundColor: "rgba(56, 189, 248, 0.15)",
        fill: true,
        tension: 0.35,
      },
    ],
  };

  const lineOptions: ChartOptions<"line"> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins,
    scales: {
      x: {
        ticks: { color: tick },
        grid: { color: grid },
      },
      y: {
        ticks: {
          color: tick,
          callback: (value) =>
            `$${Number(value).toLocaleString("en-US", { maximumFractionDigits: 0 })}`,
        },
        grid: { color: grid },
      },
    },
    onClick: (_event, elements, chart) => {
      if (!elements.length || !onLineClick) return;
      const idx = elements[0].index;
      const label = String(chart.data.labels?.[idx] ?? "");
      const value = Number(chart.data.datasets[0].data[idx]);
      onLineClick(label, value);
    },
  };

  const barData = {
    labels: salesByCategory.map((c) => c.category),
    datasets: [
      {
        label: "Sales",
        data: salesByCategory.map((c) => c.sales),
        backgroundColor: [
          "rgba(56, 189, 248, 0.75)",
          "rgba(129, 140, 248, 0.75)",
          "rgba(52, 211, 153, 0.75)",
          "rgba(251, 191, 36, 0.75)",
          "rgba(244, 114, 182, 0.75)",
        ],
      },
    ],
  };

  const barOptions: ChartOptions<"bar"> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins,
    scales: {
      x: {
        ticks: { color: tick },
        grid: { display: false },
      },
      y: {
        ticks: {
          color: tick,
          callback: (value) =>
            `$${Number(value).toLocaleString("en-US", { maximumFractionDigits: 0 })}`,
        },
        grid: { color: grid },
      },
    },
    onClick: (_event, elements, chart) => {
      if (!elements.length || !onBarClick) return;
      const idx = elements[0].index;
      const label = String(chart.data.labels?.[idx] ?? "");
      const value = Number(chart.data.datasets[0].data[idx]);
      onBarClick(label, value);
    },
  };

  const pieData = {
    labels: trafficSources.map((t) => t.source),
    datasets: [
      {
        data: trafficSources.map((t) => t.percent),
        backgroundColor: [
          "#38bdf8",
          "#818cf8",
          "#34d399",
          "#fbbf24",
          "#f472b6",
        ],
        borderWidth: 0,
      },
    ],
  };

  const pieOptions: ChartOptions<"pie"> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: plugins.legend,
      tooltip: {
        ...plugins.tooltip,
        callbacks: {
          label: (ctx: TooltipItem<"pie">) => {
            const raw = ctx.raw as number;
            return `${ctx.label}: ${raw}%`;
          },
        },
      },
    },
    onClick: (_event, elements, chart) => {
      if (!elements.length || !onPieClick) return;
      const idx = elements[0].index;
      const label = String(chart.data.labels?.[idx] ?? "");
      const value = Number(chart.data.datasets[0].data[idx]);
      onPieClick(label, value);
    },
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="rounded-2xl border border-[var(--card-border)] bg-[var(--card)] p-4 shadow-sm">
        <h3 className="mb-3 text-sm font-semibold text-[var(--foreground)]">
          Revenue over time
        </h3>
        <div className="h-72">
          <Line data={lineData} options={lineOptions} />
        </div>
        <p className="mt-2 text-xs text-[var(--muted)]">
          Click a point to open details.
        </p>
      </div>

      <div className="rounded-2xl border border-[var(--card-border)] bg-[var(--card)] p-4 shadow-sm">
        <h3 className="mb-3 text-sm font-semibold text-[var(--foreground)]">
          Sales by category
        </h3>
        <div className="h-72">
          <Bar data={barData} options={barOptions} />
        </div>
        <p className="mt-2 text-xs text-[var(--muted)]">
          Click a bar to drill into that category.
        </p>
      </div>

      <div className="rounded-2xl border border-[var(--card-border)] bg-[var(--card)] p-4 shadow-sm lg:col-span-2">
        <h3 className="mb-3 text-sm font-semibold text-[var(--foreground)]">
          Traffic sources
        </h3>
        <div className="mx-auto h-80 max-w-lg">
          <Pie data={pieData} options={pieOptions} />
        </div>
        <p className="mt-2 text-center text-xs text-[var(--muted)]">
          Click a slice to inspect that channel.
        </p>
      </div>
    </div>
  );
}
