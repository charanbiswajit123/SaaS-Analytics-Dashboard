"use client";

import { Component, type ErrorInfo, type ReactNode } from "react";

type Props = { children: ReactNode };

type State = { hasError: boolean };

/**
 * Isolates Chart.js failures so the rest of the dashboard stays usable (filters, table, KPI cache).
 */
export class ChartErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("[charts]", error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="rounded-2xl border border-rose-500/40 bg-rose-500/10 p-8 text-center text-sm text-rose-800 dark:text-rose-100">
          <p className="font-semibold">Charts could not be displayed.</p>
          <p className="mt-2 text-rose-700/90 dark:text-rose-200/90">
            Try refreshing the page. Other dashboard sections remain available.
          </p>
        </div>
      );
    }
    return this.props.children;
  }
}
