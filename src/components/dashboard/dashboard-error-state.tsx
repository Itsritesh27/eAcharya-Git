"use client";

import Link from "next/link";
import { AlertTriangle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

export function DashboardErrorState({
  title = "This page could not load",
  description = "Your account and saved learning data are safe. Please try again. If the problem continues, contact the platform administrator.",
  reset,
  homeHref = "/",
  homeLabel = "Go home",
}: {
  title?: string;
  description?: string;
  reset: () => void;
  homeHref?: string;
  homeLabel?: string;
}) {
  return (
    <div className="mx-auto flex min-h-[55dvh] max-w-xl flex-col items-center justify-center px-4 py-12 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 text-amber-700">
        <AlertTriangle className="h-7 w-7" aria-hidden />
      </span>
      <h1 className="mt-5 text-2xl font-extrabold text-forest-950">{title}</h1>
      <p className="mt-2 text-sm leading-6 text-forest-600">{description}</p>
      <div className="mt-6 flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
        <Button onClick={reset} className="w-full sm:w-auto"><RefreshCw className="h-4 w-4" aria-hidden /> Try again</Button>
        <Link href={homeHref} className="inline-flex min-h-11 items-center justify-center rounded-xl border border-sage-300 bg-white px-5 py-2.5 text-sm font-semibold text-forest-900 transition hover:bg-sage-50">{homeLabel}</Link>
      </div>
    </div>
  );
}
