import type { Metadata } from "next";
import { PageShell } from "@/components/layout/page-shell";
import { ExpandedSimulation } from "@/components/economics-lab/expanded-simulations";

export const metadata: Metadata = { title: "Circular Flow of Income | Economics Lab", description: "Explore the circular flow of income in two-, three- and four-sector models." };

export default function Page() {
  return <PageShell><ExpandedSimulation id="circular-flow" /></PageShell>;
}
