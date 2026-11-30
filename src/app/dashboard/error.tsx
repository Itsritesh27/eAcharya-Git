"use client";

export default function DashboardError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="mx-auto max-w-xl py-16 text-center">
      <h1 className="text-2xl font-extrabold text-forest-950">The dashboard could not load</h1>
      <p className="mt-2 text-sm leading-6 text-forest-600">Your account is safe. Try loading this page again. If the problem continues, contact the platform administrator.</p>
      <button type="button" onClick={reset} className="mt-6 rounded-xl bg-brand-700 px-5 py-3 text-sm font-bold text-white hover:bg-brand-800">Try again</button>
    </main>
  );
}
