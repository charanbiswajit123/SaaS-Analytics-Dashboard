"use client";

import { useEffect } from "react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { setTheme } from "@/store/dashboardSlice";

const STORAGE_KEY = "analytics-dashboard-theme";

/**
 * Applies `dark` on <html>, hydrates theme from localStorage, and respects system preference when mode is `system`.
 */
export function ThemeSync() {
  const dispatch = useAppDispatch();
  const theme = useAppSelector((s) => s.dashboard.theme);

  useEffect(() => {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (
      stored === "light" ||
      stored === "dark" ||
      stored === "system"
    ) {
      dispatch(setTheme(stored));
    }
  }, [dispatch]);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, theme);
  }, [theme]);

  useEffect(() => {
    const root = document.documentElement;

    const apply = () => {
      if (theme === "dark") {
        root.classList.add("dark");
        return;
      }
      if (theme === "light") {
        root.classList.remove("dark");
        return;
      }
      const mq = window.matchMedia("(prefers-color-scheme: dark)");
      root.classList.toggle("dark", mq.matches);
    };

    apply();

    if (theme !== "system") return;

    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const listener = () => apply();
    mq.addEventListener("change", listener);
    return () => mq.removeEventListener("change", listener);
  }, [theme]);

  return null;
}
