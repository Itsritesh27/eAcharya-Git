import type { Metadata } from "next";
import { PageShell } from "@/components/layout/page-shell";
import { ExpandedSimulation } from "@/components/economics-lab/expanded-simulations";

export const metadata: Metadata = { title: "Banking and Money Lab | Economics Lab", description: "Calculate simple interest, compound interest and loan repayments." };

export default function Page() {
  return <PageShell><ExpandedSimulation id="banking-money" /></PageShell>;
}
