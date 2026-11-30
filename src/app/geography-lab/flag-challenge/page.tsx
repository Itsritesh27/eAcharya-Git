import type { Metadata } from "next";
import { PageShell } from "@/components/layout/page-shell";
import { FlagChallengeGame } from "@/components/learning-games/flag-challenge-game";

export const metadata: Metadata = {
  title: "Flag Challenge | Geography Lab",
  description: "Identify country flags, earn points and unlock harder levels in Geography Lab.",
};

export default function FlagChallengePage() {
  return <PageShell><FlagChallengeGame /></PageShell>;
}
