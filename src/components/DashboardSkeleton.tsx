/**
 * Route-level skeleton shown while the dashboard segment prepares (pairs with `loading.tsx`).
 */
export function DashboardSkeleton() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <div className="mb-8 h-10 w-64 animate-pulse rounded-lg bg-zinc-200 dark:bg-slate-700" />
      <div className="mb-6 grid gap-4 md:grid-cols-3">
        {[1, 2, 3].map((k) => (
          <div
            key={k}
            className="h-32 animate-pulse rounded-2xl bg-zinc-200 dark:bg-slate-700"
          />
        ))}
      </div>
      <div className="mb-6 h-24 animate-pulse rounded-2xl bg-zinc-200 dark:bg-slate-700" />
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="h-80 animate-pulse rounded-2xl bg-zinc-200 dark:bg-slate-700" />
        <div className="h-80 animate-pulse rounded-2xl bg-zinc-200 dark:bg-slate-700" />
      </div>
    </div>
  );
}
