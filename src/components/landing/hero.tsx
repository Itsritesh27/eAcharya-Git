import { ArrowRight } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { DeferredEarth3D } from "./earth-3d-deferred";

export function Hero() {
  return (
    <section className="relative min-h-[60vh] overflow-hidden bg-gradient-to-br from-sand-50 via-sage-50 to-sand-100/70 pb-16 portrait:min-h-auto portrait:py-12">
      {/* Subtle background pattern for visual interest without performance cost */}
      <div
        aria-hidden
        className="absolute inset-0 opacity-30 [background:radial-gradient(circle_at_20%_30%,#d9efe5_0%,#f5f1e6_40%,transparent_60%)]"
      />

      <div className="container-page relative grid items-center gap-12 py-16 portrait:grid-cols-1 portrait:gap-6 portrait:py-8 lg:grid-cols-[1fr_320px] lg:gap-10 lg:py-20">
        <div className="space-y-6">
          {/* Badge */}
          <div className="inline-flex items-center rounded-pill bg-brand-100 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-brand-800">
            NCERT-aligned · Classes 9&ndash;12
          </div>

          {/* Headline */}
          <h1 className="text-3xl font-extrabold leading-tight text-forest-950 sm:text-4xl md:text-5xl lg:text-6xl 2xl:leading-[1.02]">
            Learn the Earth.
            <br />
            <span className="text-brand-600">Understand the World.</span>
          </h1>

          {/* Subheadline */}
          <p className="mx-auto max-w-prose text-base leading-relaxed text-forest-700 sm:text-lg">
            eAcharya is a modern Geography and Economics learning platform for Classes 9&ndash;12, aligned
            with NCERT. Explore interactive lessons, rich visual resources, practice assessments and a
            collaborative learning community.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-wrap gap-3">
            <ButtonLink href="/courses" size="lg">
              Explore Courses
              <ArrowRight className="h-4 w-4" aria-hidden />
            </ButtonLink>
            <ButtonLink href="/geography-lab" variant="secondary" size="lg">
              Geography Lab
            </ButtonLink>
            <ButtonLink href="/economics-lab" variant="secondary" size="lg">
              Economics Lab
            </ButtonLink>
          </div>
        </div>

        {/* Earth visualization - deferred for performance */}
        <div className="relative mx-auto w-full max-w-[520px] lg:ml-auto">
          <DeferredEarth3D className="aspect-[16/9] h-full w-full max-w-full" />
        </div>
      </div>
    </section>
  );
}