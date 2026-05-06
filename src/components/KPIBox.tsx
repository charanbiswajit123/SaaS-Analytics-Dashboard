import type { TrendDirection } from "@/types/dashboard";

type KPIBoxProps = {
  title: string;
  value: string;
  trendPercent: number;
  trendDirection: TrendDirection;
};

function TrendIcon({ direction }: { direction: TrendDirection }) {
  if (direction === "flat") {
    return (
      <span className="text-zinc-400" aria-hidden>
        —
      </span>
    );
  }
  return (
    <svg
      className={
        direction === "up" ? "text-emerald-500" : "text-rose-500"
      }
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden
    >
      {direction === "up" ? (
        <path d="M12 19V5M5 12l7-7 7 7" />
      ) : (
        <path d="M12 5v14M19 12l-7 7-7-7" />
      )}
    </svg>
  );
}

/**
 * KPI surface: headline metric plus prior-period delta for quick scanning.
 */
export function KPIBox({
  title,
  value,
  trendPercent,
  trendDirection,
}: KPIBoxProps) {
  const signed =
    trendDirection === "flat"
      ? "0%"
      : `${trendPercent > 0 ? "+" : ""}${trendPercent.toFixed(1)}%`;

  return (
    <div className="rounded-2xl border border-[var(--card-border)] bg-[var(--card)] p-5 shadow-sm transition-shadow hover:shadow-md dark:shadow-none">
      <p className="text-sm font-medium text-[var(--muted)]">{title}</p>
      <p className="mt-2 text-2xl font-semibold tracking-tight text-[var(--foreground)] sm:text-3xl">
        {value}
      </p>
      <div className="mt-3 flex items-center gap-2 text-sm">
        <TrendIcon direction={trendDirection} />
        <span
          className={
            trendDirection === "up"
              ? "text-emerald-600 dark:text-emerald-400"
              : trendDirection === "down"
                ? "text-rose-600 dark:text-rose-400"
                : "text-zinc-500"
          }
        >
          {signed}
        </span>
        <span className="text-[var(--muted)]">vs prior period</span>
      </div>
    </div>
  );
}
