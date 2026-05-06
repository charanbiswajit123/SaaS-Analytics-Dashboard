"use client";

import { useMemo } from "react";
import { Provider } from "react-redux";
import { makeStore } from "@/store/store";

/**
 * One Redux store per browser session (survives navigations, avoids SSR state leakage).
 */
export function ReduxProvider({ children }: { children: React.ReactNode }) {
  const store = useMemo(() => makeStore(), []);
  return <Provider store={store}>{children}</Provider>;
}
