import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { ReduxProvider } from "@/components/providers/ReduxProvider";
import { ThemeSync } from "@/components/providers/ThemeSync";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "SaaS Analytics",
    template: "%s · SaaS Analytics",
  },
  description:
    "Responsive analytics dashboard with KPIs, Chart.js visualizations, and Redux-managed filters.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <ReduxProvider>
          <ThemeSync />
          {children}
        </ReduxProvider>
      </body>
    </html>
  );
}
