"use client";

import { useEffect } from "react";

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[dashboard-route]", error);
  }, [error]);

  return (
    <div className="mx-auto flex min-h-[50vh] max-w-lg flex-col items-center justify-center gap-4 px-4 py-16 text-center">
      <h2 className="text-xl font-semibold text-[var(--foreground)]">
        Something went wrong
      </h2>
      <p className="text-sm text-[var(--muted)]">
        {error.message || "Unexpected error while rendering the dashboard."}
      </p>
      <button
        type="button"
        className="rounded-lg bg-sky-600 px-4 py-2 text-sm font-medium text-white hover:bg-sky-500"
        onClick={() => reset()}
      >
        Try again
      </button>
    </div>
  );
}
