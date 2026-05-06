import type { DashboardFilters, DashboardPayload } from "@/types/dashboard";

/**
 * Serializes filters into query params for the mock dashboard API.
 */
function buildSearchParams(filters: DashboardFilters): URLSearchParams {
  const p = new URLSearchParams();
  p.set("preset", filters.datePreset);
  if (filters.datePreset === "custom") {
    if (filters.customStart) p.set("start", filters.customStart);
    if (filters.customEnd) p.set("end", filters.customEnd);
  }
  p.set("region", filters.region);
  p.set("category", filters.category);
  return p;
}

/**
 * Client-side fetch helper used by Redux thunks. Uses relative URLs so it works on any host.
 */
export async function fetchDashboard(
  filters: DashboardFilters,
): Promise<DashboardPayload> {
  const qs = buildSearchParams(filters).toString();
  const res = await fetch(`/api/dashboard?${qs}`, {
    method: "GET",
    cache: "no-store",
    headers: { Accept: "application/json" },
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `Request failed (${res.status})`);
  }

  return res.json() as Promise<DashboardPayload>;
}
