# SaaS Analytics Dashboard

A responsive analytics experience built with **Next.js (App Router)**, **Redux Toolkit**, **Tailwind CSS**, and **Chart.js**. It demonstrates KPI cards, interactive charts with drill-down, filter-driven mock APIs, paginated tables, theme switching, polling-based refresh, and production-minded boundaries (loading skeletons, route-level errors, chart error isolation).

## Requirements

- Node.js 20+ recommended (matches Next.js 16)

## Setup

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) — the home route redirects to `/dashboard`.

### Scripts

| Command        | Purpose                          |
| -------------- | -------------------------------- |
| `npm run dev`  | Development server (Turbopack)   |
| `npm run build`| Production build + typecheck     |
| `npm run start`| Serve production build           |
| `npm run lint` | ESLint                           |

## Architecture notes

- **Server vs client**: `src/app/dashboard/page.tsx` stays a Server Component for metadata; `DashboardClient` is a client boundary for Redux, polling, and charts.
- **Charts**: `DashboardCharts` loads with `next/dynamic` (`ssr: false`) so Chart.js stays off the server bundle.
- **State**: Filters, dashboard payload, UI theme, and drill-down live in `dashboardSlice`; `ThemeSync` mirrors theme mode to `<html class="dark">` and localStorage.
- **API**: `GET /api/dashboard` returns deterministic mock data derived from query params (preset, dates, region, category).

### Folder map (under `src/`)

Create Next App uses the `src/` directory; paths align with the requested layout:

| Intended path        | In this repo                          |
| -------------------- | ------------------------------------- |
| `app/dashboard`      | `src/app/dashboard/`                  |
| `components/*`       | `src/components/`                     |
| `store/dashboardSlice.ts` | `src/store/dashboardSlice.ts`    |
| `lib/api.ts`         | `src/lib/api.ts`                      |
| `types`              | `src/types/dashboard.ts`              |

## Feature checklist

- KPI cards with trend arrows and percentage deltas
- Line (revenue), bar (category sales), pie (traffic mix) charts — clickable for drill-down modal
- Filters: 7d / 30d / custom dates, region, category; reset + manual refresh
- Table: search, sort, pagination
- Redux Toolkit async thunk → `/api/dashboard`
- 30s polling to simulate near-real-time refresh + loading / error handling
- Light / dark / system theme toggle
- CSV export for the current transaction list
- Loading skeletons (`loading.tsx`, chart lazy-load fallback), route `error.tsx`, `ChartErrorBoundary`
