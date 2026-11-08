import Link from "next/link";
import { ArrowRight } from "lucide-react";

const CLASSES = [
  { grade: 9, subtitle: "Contemporary India I · Economics" },
  { grade: 10, subtitle: "Contemporary India II · Economic Development" },
  { grade: 11, subtitle: "Physical Geography · Indian Economy · Statistics" },
  { grade: 12, subtitle: "People and Economy · Micro and Macroeconomics" },
] as const;

const CARD_BACKGROUNDS: Record<typeof CLASSES[number]["grade"], string> = {
  9: "bg-[linear-gradient(135deg,_#eff8f2_0%,_#d9efe5_40%,_#b3dfca_100%)]",
  10: "bg-[linear-gradient(135deg,_#f0f7f6_0%,_#e4ece6_40%,_#cfdcd3_100%)]",
  11: "bg-[linear-gradient(135deg,_#e8f3f9_0%,_#cfe3f0_40%,_#b3c7b9_100%)]",
  12: "bg-[linear-gradient(135deg,_#f0f4f8_0%,_#e8eff5_40%,_#d8ecf3_100%)]",
};

export function ClassCards() {
  return (
    <section id="classes" aria-labelledby="classes-heading" className="container-page py-12 sm:py-16">
      <h2 id="classes-heading" className="text-2xl font-extrabold sm:text-3xl text-center text-forest-900">
        Choose Your Class
      </h2>
      <p className="mt-2 text-forest-600 text-center">
        Explore NCERT Geography and Economics courses and start your learning journey.
      </p>

      <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {CLASSES.map(({ grade, subtitle }) => (
          <li key={grade}>
            <Link
              href={`/courses?grade=${grade}`}
              className={`group flex h-full flex-col overflow-hidden rounded-card border border-sage-200 bg-white shadow-xs transition-colors hover:shadow-md hover:-translate-y-1 focus-visible:ring-2 focus-visible:ring-brand-500 ${CARD_BACKGROUNDS[grade]}`}
              aria-label={`Class ${grade}`}
            >
              <div className="flex-1 flex items-center justify-center p-4">
                <div className="text-center">
                  <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-brand-100 text-brand-700 mb-2">
                    <span className="text-2xl font-bold text-brand-600">{grade}</span>
                  </div>
                  <h3 className="text-lg font-bold text-forest-950">Class {grade}</h3>
                  <p className="mt-1 text-sm leading-snug text-forest-600">{subtitle}</p>
                </div>
              </div>
              <div className="flex items-center justify-end gap-2 p-4">
                <ArrowRight
                  className="h-4 w-4 shrink-0 text-brand-600 transition group-hover:translate-x-0.5"
                  aria-hidden
                />
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}