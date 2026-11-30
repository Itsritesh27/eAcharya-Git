import type { Metadata } from "next";
import { PageShell } from "@/components/layout/page-shell";
import { ExpandedSimulation } from "@/components/economics-lab/expanded-simulations";

export const metadata: Metadata = { title: "Development Indicators Practice Comparison | Economics Lab", description: "Compare economic and social development indicators." };

export default function Page() {
  return <PageShell><ExpandedSimulation id="development-indicators" /></PageShell>;
}
