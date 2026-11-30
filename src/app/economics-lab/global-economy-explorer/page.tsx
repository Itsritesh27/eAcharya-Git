import type { Metadata } from "next";
import { PageShell } from "@/components/layout/page-shell";
import { GlobalEconomyExplorer } from "@/components/economics-lab/global-economy-explorer";

export const metadata: Metadata = {
  title: "Global Economy Explorer | eAcharya Economics Lab",
  description: "Explore World Bank economic indicators, compare countries and study global economic patterns.",
};

export default function GlobalEconomyExplorerPage() {
  return <PageShell><GlobalEconomyExplorer /></PageShell>;
}
