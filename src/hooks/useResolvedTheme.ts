"use client";

import { useSyncExternalStore } from "react";
import type { ThemeMode } from "@/types/dashboard";

function subscribeDarkPreference(cb: () => void) {
  const mq = window.matchMedia("(prefers-color-scheme: dark)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

function getDarkPreferenceSnapshot() {
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

function getDarkPreferenceServerSnapshot() {
  return "light" as const;
}

/**
 * Collapses `system` into an actual light/dark label for Chart.js and other non-CSS consumers.
 * Uses `useSyncExternalStore` so system preference updates do not require effects.
 */
export function useResolvedTheme(mode: ThemeMode): "light" | "dark" {
  const system = useSyncExternalStore(
    subscribeDarkPreference,
    getDarkPreferenceSnapshot,
    getDarkPreferenceServerSnapshot,
  );

  if (mode === "dark") return "dark";
  if (mode === "light") return "light";
  return system;
}
