import { NextResponse } from "next/server";
import type {
  CategorySale,
  DashboardPayload,
  DatePreset,
  KpiMetric,
  RevenuePoint,
  TrafficSlice,
  TransactionRow,
} from "@/types/dashboard";

export const dynamic = "force-dynamic";

type Query = {
  preset: DatePreset;
  start?: string;
  end?: string;
  region: string;
  category: string;
};

/** Deterministic pseudo-random from a string seed (stable mock data per filter combo). */
function hashSeed(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed: number) {
  return function rand() {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function parseQuery(searchParams: URLSearchParams): Query {
  const preset = (searchParams.get("preset") ?? "7d") as DatePreset;
  const valid: DatePreset[] = ["7d", "30d", "custom"];
  const p = valid.includes(preset) ? preset : "7d";
  return {
    preset: p,
    start: searchParams.get("start") ?? undefined,
    end: searchParams.get("end") ?? undefined,
    region: searchParams.get("region") ?? "all",
    category: searchParams.get("category") ?? "all",
  };
}

function dayRange(preset: DatePreset, start?: string, end?: string): number {
  if (preset === "7d") return 7;
  if (preset === "30d") return 30;
  if (preset === "custom" && start && end) {
    const a = new Date(start).getTime();
    const b = new Date(end).getTime();
    if (!Number.isFinite(a) || !Number.isFinite(b) || b < a) return 14;
    return Math.min(90, Math.ceil((b - a) / 86400000) + 1);
  }
  return 14;
}

function buildPayload(query: Query): DashboardPayload {
  const seedStr = JSON.stringify(query);
  const rand = mulberry32(hashSeed(seedStr));
  const days = dayRange(query.preset, query.start, query.end);

  const regionFactor =
    query.region === "all"
      ? 1
      : 0.85 + rand() * 0.25 + query.region.length * 0.001;
  const catFactor =
    query.category === "all"
      ? 1
      : 0.8 + rand() * 0.3 + query.category.length * 0.002;

  const baseRevenue = 12000 + rand() * 8000;
  const totalRevenue = Math.round(baseRevenue * regionFactor * catFactor * (days / 7));
  const activeUsers = Math.round(800 + rand() * 1200 * regionFactor);
  const conversionRate = Math.min(
    12,
    Math.max(1.5, 3 + rand() * 5 * catFactor),
  );

  const kpis: KpiMetric[] = [
    {
      id: "revenue",
      label: "Total Revenue",
      value: totalRevenue,
      formatted: new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
        maximumFractionDigits: 0,
      }).format(totalRevenue),
      trendPercent: Math.round((rand() - 0.35) * 20 * 10) / 10,
      trendDirection:
        rand() > 0.45 ? "up" : rand() > 0.2 ? "down" : "flat",
    },
    {
      id: "users",
      label: "Active Users",
      value: activeUsers,
      formatted: activeUsers.toLocaleString("en-US"),
      trendPercent: Math.round((rand() - 0.3) * 15 * 10) / 10,
      trendDirection:
        rand() > 0.4 ? "up" : rand() > 0.25 ? "down" : "flat",
    },
    {
      id: "conversion",
      label: "Conversion Rate",
      value: conversionRate,
      formatted: `${conversionRate.toFixed(1)}%`,
      trendPercent: Math.round((rand() - 0.5) * 8 * 10) / 10,
      trendDirection:
        rand() > 0.42 ? "up" : rand() > 0.28 ? "down" : "flat",
    },
  ];

  const revenueOverTime: RevenuePoint[] = [];
  const today = new Date();
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const iso = d.toISOString().slice(0, 10);
    const wave = 0.65 + rand() * 0.7 + Math.sin(i / 3) * 0.15;
    revenueOverTime.push({
      date: iso,
      revenue: Math.round((totalRevenue / days) * wave * regionFactor),
    });
  }

  const categories = ["Electronics", "Apparel", "Home", "Beauty", "Sports"];
  const salesByCategory: CategorySale[] = categories.map((category) => ({
    category,
    sales: Math.round(
      (rand() * 5000 + 2000) *
        (query.category === "all" || query.category === category ? 1 : 0.35) *
        catFactor,
    ),
  }));

  const trafficSources: TrafficSlice[] = [
    {
      source: "Organic",
      percent: Math.round(35 + rand() * 15),
      sessions: Math.round(activeUsers * (0.35 + rand() * 0.1)),
    },
    {
      source: "Paid",
      percent: Math.round(22 + rand() * 12),
      sessions: Math.round(activeUsers * (0.22 + rand() * 0.08)),
    },
    {
      source: "Direct",
      percent: Math.round(18 + rand() * 10),
      sessions: Math.round(activeUsers * (0.18 + rand() * 0.06)),
    },
    {
      source: "Social",
      percent: Math.round(12 + rand() * 8),
      sessions: Math.round(activeUsers * (0.12 + rand() * 0.05)),
    },
    {
      source: "Referral",
      percent: Math.round(8 + rand() * 6),
      sessions: Math.round(activeUsers * (0.08 + rand() * 0.04)),
    },
  ];

  const regions = ["North America", "Europe", "APAC", "LATAM"];
  const statuses: TransactionRow["status"][] = [
    "completed",
    "pending",
    "refunded",
  ];

  const transactions: TransactionRow[] = Array.from({ length: 48 }, (_, i) => {
    const amount = Math.round(30 + rand() * 400);
    const region =
      query.region === "all"
        ? regions[Math.floor(rand() * regions.length)]
        : query.region;
    const category =
      query.category === "all"
        ? categories[Math.floor(rand() * categories.length)]
        : query.category;
    const dayOffset = Math.floor(rand() * days);
    const dt = new Date(today);
    dt.setDate(dt.getDate() - dayOffset);
    return {
      id: `tx-${hashSeed(seedStr + i)}`,
      date: dt.toISOString().slice(0, 10),
      customer: `User ${1000 + Math.floor(rand() * 9000)}`,
      amount,
      region,
      category,
      status: statuses[Math.floor(rand() * statuses.length)],
    };
  });

  return {
    kpis,
    revenueOverTime,
    salesByCategory,
    trafficSources,
    transactions,
    updatedAt: new Date().toISOString(),
  };
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const query = parseQuery(searchParams);
    const payload = buildPayload(query);
    return NextResponse.json(payload);
  } catch {
    return NextResponse.json(
      { error: "Failed to build dashboard payload" },
      { status: 500 },
    );
  }
}
