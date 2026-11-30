import type { Metadata } from "next";
import { PageShell } from "@/components/layout/page-shell";
import { EconomicsCaseChallenge } from "@/components/economics-lab/expanded-simulations";

export const metadata: Metadata = { title: "Economics Case Challenge | Economics Lab", description: "Practise economics through everyday case-based questions." };

export default function Page() {
  return <PageShell><EconomicsCaseChallenge /></PageShell>;
}
