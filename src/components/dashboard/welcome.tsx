import { PageHeader } from "@/components/ui/page-header";

/** Legacy wrapper retained for feature pages while using the shared page-header system. */
export function Welcome({ name, subtitle }: { name: string; subtitle: string }) {
  const first = name.trim().split(/\s+/)[0];
  return <PageHeader eyebrow="Dashboard" title={first ? `Welcome, ${first}` : "Welcome"} description={subtitle} />;
}

export function SectionHeading({ children, action }: { children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
      <h2 className="text-lg font-bold tracking-tight text-forest-950">{children}</h2>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}
