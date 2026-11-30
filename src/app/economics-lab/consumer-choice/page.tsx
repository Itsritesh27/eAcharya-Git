import type { Metadata } from "next";
import { PageShell } from "@/components/layout/page-shell";
import { ExpandedSimulation } from "@/components/economics-lab/expanded-simulations";

export const metadata: Metadata = { title: "Consumer Choice Simulator | Economics Lab", description: "Explore consumer budgets, prices, affordable bundles and opportunity cost." };

export default function Page() {
  return <PageShell><ExpandedSimulation id="consumer-choice" /></PageShell>;
}
