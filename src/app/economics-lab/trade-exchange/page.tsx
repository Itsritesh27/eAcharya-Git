import type { Metadata } from "next";
import { PageShell } from "@/components/layout/page-shell";
import { ExpandedSimulation } from "@/components/economics-lab/expanded-simulations";

export const metadata: Metadata = { title: "International Trade and Exchange Lab | Economics Lab", description: "Explore exchange-rate conversion, trade balance and comparative advantage." };

export default function Page() {
  return <PageShell><ExpandedSimulation id="trade-exchange" /></PageShell>;
}
