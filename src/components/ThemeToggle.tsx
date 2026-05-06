"use client";

import { setTheme } from "@/store/dashboardSlice";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import type { ThemeMode } from "@/types/dashboard";

/**
 * Theme switcher persisted via ThemeSync + localStorage.
 */
export function ThemeToggle() {
  const mode = useAppSelector((s) => s.dashboard.theme);
  const dispatch = useAppDispatch();

  return (
    <label className="flex items-center gap-2 text-sm text-[var(--muted)]">
      Theme
      <select
        className="rounded-lg border border-[var(--card-border)] bg-[var(--card)] px-2 py-1.5 text-[var(--foreground)] focus:outline-none focus:ring-2 focus:ring-sky-500/40"
        value={mode}
        onChange={(e) => dispatch(setTheme(e.target.value as ThemeMode))}
      >
        <option value="system">System</option>
        <option value="light">Light</option>
        <option value="dark">Dark</option>
      </select>
    </label>
  );
}
