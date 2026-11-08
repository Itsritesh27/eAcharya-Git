import { ArrowRight } from "lucide-react";
import { PageShell } from "@/components/layout/page-shell";
import { Hero } from "@/components/landing/hero";
import { FeatureStrip } from "@/components/landing/feature-strip";
import { ClassCards } from "@/components/landing/class-cards";
import { ButtonLink } from "@/components/ui/button";

export default function HomePage() {
  return (
    <PageShell>
      <Hero />
      <FeatureStrip />
      <ClassCards />
      <section aria-label="Primary call to action" className="container-page py-16 sm:py-24 bg-brand-950/30 backdrop-blur relative overflow-hidden">
        <div
          aria-hidden
          className="absolute inset-0 opacity-10 [background:radial-gradient(circle_at_85%_120%,transparent_0,transparent_14px,#fff_15px,transparent_16px)]"
        />
        <div className="relative max-w-3xl mx-auto text-center">
          <h2 className="text-3xl font-extrabold text-white sm:text-4xl md:text-5xl">
            Start Your Geography and Economics Learning Journey Today
          </h2>
          <p className="mt-2 text-sm text-brand-100 sm:text-base max-w-2xl mx-auto">
            Explore complete courses, practice assessments, interactive maps, economics tools and much more.
          </p>
          <ButtonLink href="/sign-up" variant="secondary" size="lg" className="relative mt-6 sm:mt-0 mx-auto">
            Get Started <ArrowRight className="h-4 w-4" aria-hidden />
          </ButtonLink>
        </div>
      </section>
    </PageShell>
  );
}
