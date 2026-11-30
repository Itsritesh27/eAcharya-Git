import type { Metadata } from "next";
import { PageShell } from "@/components/layout/page-shell";
import { ExpandedSimulation } from "@/components/economics-lab/expanded-simulations";

export const metadata: Metadata = { title: "Government Budget Simulator | Economics Lab", description: "Explore public receipts, expenditure and fiscal deficit." };

export default function Page() {
  return <PageShell><ExpandedSimulation id="government-budget" /></PageShell>;
}
