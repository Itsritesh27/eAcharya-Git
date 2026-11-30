import type { Metadata } from "next";
import { PageShell } from "@/components/layout/page-shell";
import { ExpandedSimulation } from "@/components/economics-lab/expanded-simulations";

export const metadata: Metadata = { title: "Economics Practical Workbook | Economics Lab", description: "Prepare a structured economics practical record." };

export default function Page() {
  return <PageShell><ExpandedSimulation id="practical-workbook" /></PageShell>;
}
