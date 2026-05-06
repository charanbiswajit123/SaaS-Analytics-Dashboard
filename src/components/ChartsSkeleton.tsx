/** Placeholder while Chart.js bundles load via `next/dynamic`. */
export function ChartsSkeleton() {
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="h-80 animate-pulse rounded-2xl bg-zinc-200 dark:bg-slate-700" />
      <div className="h-80 animate-pulse rounded-2xl bg-zinc-200 dark:bg-slate-700" />
      <div className="h-96 animate-pulse rounded-2xl bg-zinc-200 dark:bg-slate-700 lg:col-span-2" />
    </div>
  );
}
