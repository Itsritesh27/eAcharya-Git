import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { ReactNode } from "react";

type Breadcrumb = { label: string; href?: string };

/** Consistent page title, context, breadcrumbs and primary page action. */
export function PageHeader({
  title,
  description,
  eyebrow,
  action,
  breadcrumbs,
}: {
  title: string;
  description?: string;
  eyebrow?: string;
  action?: ReactNode;
  breadcrumbs?: Breadcrumb[];
}) {
  return (
    <header className="mb-7">
      {breadcrumbs?.length ? (
        <nav aria-label="Breadcrumb" className="mb-3">
          <ol className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-forest-500">
            {breadcrumbs.map((crumb, index) => (
              <li key={`${crumb.label}-${index}`} className="inline-flex items-center gap-1.5">
                {index > 0 && <ChevronRight className="h-3.5 w-3.5 text-forest-400" aria-hidden />}
                {crumb.href && index !== breadcrumbs.length - 1 ? (
                  <Link href={crumb.href} className="rounded-sm hover:text-brand-700 hover:underline">{crumb.label}</Link>
                ) : (
                  <span aria-current={index === breadcrumbs.length - 1 ? "page" : undefined} className={index === breadcrumbs.length - 1 ? "text-forest-800" : undefined}>{crumb.label}</span>
                )}
              </li>
            ))}
          </ol>
        </nav>
      ) : null}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          {eyebrow && <p className="text-xs font-bold uppercase tracking-[0.14em] text-brand-700">{eyebrow}</p>}
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-forest-950 sm:text-3xl">{title}</h1>
          {description && <p className="mt-1 max-w-3xl text-sm leading-6 text-forest-600 sm:text-base">{description}</p>}
        </div>
        {action && <div className="w-full shrink-0 sm:w-auto">{action}</div>}
      </div>
    </header>
  );
}
