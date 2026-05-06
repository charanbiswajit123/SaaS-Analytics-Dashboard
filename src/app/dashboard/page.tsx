import type { Metadata } from "next";
import { DashboardClient } from "@/components/DashboardClient";

export const metadata: Metadata = {
  title: "Analytics Dashboard",
  description:
    "Interactive SaaS analytics for revenue, users, conversions, and transactions.",
};

/**
 * Server Component shell keeps metadata/static concerns here; interactive logic lives in `DashboardClient`.
 */
export default function DashboardPage() {
  return <DashboardClient />;
}
