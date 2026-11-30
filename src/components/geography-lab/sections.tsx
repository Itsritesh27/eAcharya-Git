import Link from "next/link";
import {
  ArrowRight, Clock, CloudSun, Compass, Database, Footprints, Layers, LogIn, Map, Target, Users, Flag, Trophy, type LucideIcon,
} from "lucide-react";
import { GlobeIllustration } from "@/components/landing/globe-illustration";
import { ButtonLink } from "@/components/ui/button";
import { Card, CardBody } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { cn } from "@/lib/utils/cn";
import {
  LAB_GRADES, LAB_TOOLS, formatMinutes, type LabActivity, type LabGrade, type LabToolId,
} from "@/lib/geography-lab/catalogue";
import type { Role } from "@/types/app";

const TOOL_ICONS: Record<LabToolId, LucideIcon> = {
  map: Map, latlong: Compass, thematic: Layers, climate: CloudSun, population: Users, fieldwork: Footprints, datasets: Database,
};

export function LabHero() {
  return (
    <section className="border-b border-sage-200 bg-sage-50/70">
      <div className="container-page grid items-center gap-8 py-12 sm:py-16 lg:grid-cols-2">
        <div>
          <h1 className="text-4xl font-extrabold sm:text-5xl">Geography Lab</h1>
          <p className="mt-4 max-w-xl text-lg text-forest-700">
            Learn Geography by doing: explore maps, read real data and complete practical activities for
            Classes 9 to 12.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <ButtonLink href="#games" size="lg">
              <Trophy className="h-4 w-4" aria-hidden /> Explore games <ArrowRight className="h-4 w-4" aria-hidden />
            </ButtonLink>
            <ButtonLink href="#activities" variant="secondary" size="lg">Browse activities</ButtonLink>
            <ButtonLink href="#tools" variant="ghost" size="lg">See lab tools</ButtonLink>
          </div>
        </div>
        <GlobeIllustration className="mx-auto h-auto w-full max-w-xs sm:max-w-sm" />
      </div>
    </section>
  );
}

export function GamesSection() {
  const games = [
    {
      title: "Geo Detective",
      description: "Solve India-focused geography mysteries using clues, maps and geographical reasoning.",
      href: "/geography-lab/geo-detective",
      icon: Compass,
      detail: "14 map-based missions",
    },
    {
      title: "Flag Challenge",
      description: "Identify country flags, earn points and progress from familiar countries to smaller states and island nations.",
      href: "/geography-lab/flag-challenge",
      icon: Flag,
      detail: "4 levels · 32 questions",
    },
  ];

  return (
    <section id="games" aria-labelledby="games-heading" className="container-page scroll-mt-20 py-12">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-bold uppercase tracking-wide text-brand-700">Play and learn</p>
          <h2 id="games-heading" className="mt-1 text-2xl font-extrabold sm:text-3xl">Games</h2>
          <p className="mt-1 max-w-3xl text-forest-600">Build geographical knowledge through short, interactive challenges.</p>
        </div>
        <span className="rounded-full bg-sage-100 px-3 py-1 text-xs font-semibold text-forest-700">2 games available</span>
      </div>
      <ul className="mt-6 grid gap-4 md:grid-cols-2">
        {games.map((game) => {
          const Icon = game.icon;
          return (
            <li key={game.href}>
              <Card className="h-full transition hover:-translate-y-0.5 hover:shadow-lift">
                <CardBody className="flex h-full flex-col p-6">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-700">
                    <Icon className="h-6 w-6" aria-hidden />
                  </span>
                  <h3 className="mt-4 text-xl font-extrabold text-forest-950">{game.title}</h3>
                  <p className="mt-2 flex-1 text-sm leading-6 text-forest-600">{game.description}</p>
                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                    <span className="text-xs font-semibold text-forest-500">{game.detail}</span>
                    <ButtonLink href={game.href}>Play game <ArrowRight className="h-4 w-4" aria-hidden /></ButtonLink>
                  </div>
                </CardBody>
              </Card>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export function ToolCards() {
  return (
    <section id="tools" aria-labelledby="tools-h" className="container-page scroll-mt-20 py-12">
      <h2 id="tools-h" className="text-2xl font-extrabold sm:text-3xl">Lab tools</h2>
      <p className="mt-1 max-w-3xl text-forest-600">Explore coordinates, build thematic maps, analyse climate and population data, download India-focused project datasets, or open a practical activity. Sample data is labelled when it is illustrative rather than official statistics.</p>
      <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {LAB_TOOLS.map((tool) => {
          const Icon = TOOL_ICONS[tool.id];
          const body = (
            <>
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-sage-100 text-brand-700">
                <Icon className="h-5 w-5" aria-hidden />
              </span>
              <h3 className="mt-3 font-bold text-forest-950">{tool.title}</h3>
              <p className="mt-1 text-sm text-forest-600">{tool.description}</p>
              {tool.href ? (
                <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-brand-700">
                  Open <ArrowRight className="h-4 w-4" aria-hidden />
                </span>
              ) : (
                <span className="mt-3 inline-block rounded-pill bg-sage-100 px-2.5 py-0.5 text-xs font-semibold text-forest-700">
                  Coming soon
                </span>
              )}
            </>
          );
          return (
            <li key={tool.id}>
              {tool.href ? (
                <Link href={tool.href} className="block h-full rounded-card border border-sage-200 bg-white p-5 shadow-card transition hover:shadow-lift focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500">
                  {body}
                </Link>
              ) : (
                <div aria-disabled="true" className="h-full rounded-card border border-dashed border-sage-300 bg-sage-50/60 p-5">
                  {body}
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export function ClassTabs({ selected }: { selected: LabGrade | undefined }) {
  const items: { label: string; href: string; grade?: LabGrade }[] = [
    { label: "All classes", href: "/geography-lab#activities" },
    ...LAB_GRADES.map((g) => ({ label: `Class ${g}`, href: `/geography-lab?grade=${g}#activities`, grade: g })),
  ];
  return (
    <nav aria-label="Filter activities by class" className="mt-5">
      <ul className="flex flex-wrap gap-2">
        {items.map((it) => {
          const active = it.grade === selected;
          return (
            <li key={it.label}>
              <Link
                href={it.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "inline-flex h-10 items-center rounded-xl border px-4 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500",
                  active ? "border-brand-600 bg-brand-600 text-white" : "border-sage-300 bg-white text-forest-900 hover:bg-sage-50",
                )}
              >
                {it.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export function ActivityGrid({ activities, selected }: { activities: readonly LabActivity[]; selected: LabGrade | undefined }) {
  return (
    <section id="activities" aria-labelledby="act-h" className="container-page scroll-mt-20 py-12">
      <div className="flex flex-wrap items-baseline gap-x-3">
        <h2 id="act-h" className="text-2xl font-extrabold sm:text-3xl">Learning activities</h2>
        <span className="rounded-pill bg-sage-100 px-2.5 py-0.5 text-xs font-semibold text-forest-700">Starter catalogue</span>
      </div>
      <p className="mt-1 text-forest-600">
        A starter set of illustrative practical activities. Open one to use its workspace; the full library has search and filters.{" "}
        <Link href="/geography-lab/practicals" className="font-semibold text-brand-700 hover:underline">Browse the full library</Link>.
      </p>
      <ClassTabs selected={selected} />
      {activities.length === 0 ? (
        <div className="mt-6">
          <EmptyState icon={Footprints} title="No activities for this class yet" description="Try another class or view all classes." />
        </div>
      ) : (
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {activities.map((a) => (
            <li key={a.id}>
              <Card className="h-full">
                <CardBody className="flex h-full flex-col">
                  <p className="text-xs font-semibold text-brand-700">Class {a.grade} · {a.topic}</p>
                  <h3 className="mt-1 font-bold text-forest-950">{a.title}</h3>
                  <p className="mt-2 flex items-start gap-2 text-sm text-forest-700">
                    <Target className="mt-0.5 h-4 w-4 shrink-0 text-forest-500" aria-hidden />
                    <span><span className="sr-only">Learning objective: </span>{a.objective}</span>
                  </p>
                  <p className="mb-4 mt-2 flex items-center gap-2 text-sm text-forest-600">
                    <Clock className="h-4 w-4 text-forest-500" aria-hidden />
                    <span><span className="sr-only">Estimated duration: </span>{formatMinutes(a.minutes)}</span>
                  </p>
                  <ButtonLink href={`/geography-lab/practicals/${a.id}`} variant="secondary" className="mt-auto self-start" aria-label={`Open activity: ${a.title}`}>
                    Open activity
                  </ButtonLink>
                </CardBody>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

type GameAttemptSummary = { id: string; game_key: string; score: number; max_score: number; created_at: string };

export function ProgressPanel({ role, attempts = [], attemptsUnavailable = false }: {
  role: Role | null;
  attempts?: readonly GameAttemptSummary[];
  attemptsUnavailable?: boolean;
}) {
  return (
    <section aria-labelledby="prog-h" className="container-page pb-12">
      <h2 id="prog-h" className="text-2xl font-extrabold sm:text-3xl">
        {role === "student" ? "Your game progress" : role ? "Activity reporting" : "Track your progress"}
      </h2>
      <div className="mt-4">
        {role === null && (
          <Card><CardBody className="flex flex-wrap items-center justify-between gap-4">
            <p className="text-forest-700">Sign in to save game results and review your learning progress.</p>
            <ButtonLink href="/sign-in?next=%2Fgeography-lab" variant="secondary"><LogIn className="h-4 w-4" aria-hidden /> Sign in</ButtonLink>
          </CardBody></Card>
        )}
        {role === "student" && (
          <Card><CardBody>
            {attemptsUnavailable ? (
              <p className="text-sm text-amber-800">Game progress synchronisation is not available yet. The database migration must be applied by the platform administrator.</p>
            ) : attempts.length === 0 ? (
              <p className="text-sm text-forest-600">Your completed games will appear here. Start Geo Detective or Flag Challenge to record your first result.</p>
            ) : (
              <ul className="divide-y divide-sage-100">
                {attempts.map((attempt) => (
                  <li key={attempt.id} className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                    <div>
                      <p className="font-semibold text-forest-950">{attempt.game_key === "flag_challenge" ? "Flag Challenge" : "Geo Detective"}</p>
                      <p className="text-xs text-forest-500">{new Intl.DateTimeFormat("en-IN", { dateStyle: "medium" }).format(new Date(attempt.created_at))}</p>
                    </div>
                    <span className="rounded-full bg-sage-100 px-3 py-1 text-sm font-bold text-forest-800">{attempt.score} / {attempt.max_score}</span>
                  </li>
                ))}
              </ul>
            )}
          </CardBody></Card>
        )}
        {(role === "teacher" || role === "admin") && (
          <Card><CardBody className="flex flex-wrap items-center justify-between gap-4">
            <p className="max-w-xl text-sm text-forest-700">{role === "admin" ? "Review formative game attempts across the platform." : "Review attempts from students enrolled in courses assigned to you."} Practice scores are not graded assessment results.</p>
            <ButtonLink href={role === "admin" ? "/dashboard/admin/activities" : "/dashboard/teacher/analytics"} variant="secondary">Open activity reports</ButtonLink>
          </CardBody></Card>
        )}
      </div>
    </section>
  );
}
