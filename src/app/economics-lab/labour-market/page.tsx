import type { Metadata } from "next";
import { PageShell } from "@/components/layout/page-shell";
import { ExpandedSimulation } from "@/components/economics-lab/expanded-simulations";

export const metadata: Metadata = { title: "Employment and Labour Market Explorer | Economics Lab", description: "Calculate labour-force participation and unemployment indicators." };

export default function Page() {
  return <PageShell><ExpandedSimulation id="labour-market" /></PageShell>;
}
