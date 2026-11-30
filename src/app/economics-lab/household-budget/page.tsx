import type { Metadata } from "next";
import { PageShell } from "@/components/layout/page-shell";
import { ExpandedSimulation } from "@/components/economics-lab/expanded-simulations";

export const metadata: Metadata = { title: "Household Budget Challenge | Economics Lab", description: "Allocate household income and explore spending trade-offs." };

export default function Page() {
  return <PageShell><ExpandedSimulation id="household-budget" /></PageShell>;
}
