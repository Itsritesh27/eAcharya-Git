import { ArrowUpRight, BookOpen, ChartNoAxesCombined, GraduationCap, Landmark, Library, Scale } from "lucide-react";

const OPEN_RESOURCES = [
  {
    title: "NCERT Textbooks",
    description: "Official textbook portal for Economics and Geography books.",
    href: "https://ncert.nic.in/textbook.php",
    label: "Textbooks",
    icon: BookOpen,
  },
  {
    title: "ePathshala",
    description: "Free digital textbooks and learning materials from NCERT.",
    href: "https://epathshala.nic.in/",
    label: "Digital learning",
    icon: Library,
  },
  {
    title: "DIKSHA",
    description: "School learning resources, courses and QR-linked content.",
    href: "https://diksha.gov.in/",
    label: "Learning platform",
    icon: GraduationCap,
  },
  {
    title: "CBSE Academic",
    description: "Curriculum documents, sample papers and assessment resources.",
    href: "https://cbseacademic.nic.in/",
    label: "Syllabus & exams",
    icon: Scale,
  },
  {
    title: "RBI – Financial Education",
    description: "Official resources on money, banking, saving and financial literacy.",
    href: "https://www.rbi.org.in/",
    label: "Financial literacy",
    icon: Landmark,
  },
  {
    title: "World Bank Open Data",
    description: "Country-level indicators for projects, comparisons and data practice.",
    href: "https://data.worldbank.org/",
    label: "Economic data",
    icon: ChartNoAxesCombined,
  },
];

export function OpenResources() {
  return (
    <section aria-labelledby="open-resources-heading" className="mt-7 rounded-2xl border border-sage-200 bg-gradient-to-br from-white to-sage-50/70 p-4 shadow-card sm:p-5">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-brand-700">Free learning links</p>
          <h2 id="open-resources-heading" className="mt-1 text-lg font-extrabold text-forest-950 sm:text-xl">Open Resources</h2>
          <p className="mt-1 max-w-2xl text-sm text-forest-600">Explore trusted, freely accessible educational resources from official institutions and open data providers.</p>
        </div>
        <span className="rounded-full border border-sage-200 bg-white px-3 py-1 text-xs font-semibold text-forest-600">External websites</span>
      </div>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {OPEN_RESOURCES.map((resource) => {
          const Icon = resource.icon;
          return (
            <li key={resource.title}>
              <a href={resource.href} target="_blank" rel="noopener noreferrer" className="group flex h-full min-h-[112px] gap-3 rounded-xl border border-sage-200 bg-white p-3 transition hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-card focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sage-100 text-brand-800"><Icon className="h-5 w-5" aria-hidden /></span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-1 text-sm font-bold text-forest-900 group-hover:text-brand-800">{resource.title}<ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden /></span>
                  <span className="mt-1 block text-xs leading-5 text-forest-600">{resource.description}</span>
                  <span className="mt-2 inline-block text-[10px] font-bold uppercase tracking-wide text-brand-700">{resource.label}</span>
                </span>
              </a>
            </li>
          );
        })}
      </ul>
      <p className="mt-3 text-[11px] leading-5 text-forest-500">These links open external websites. Their content, availability and terms are managed by the respective providers.</p>
    </section>
  );
}
