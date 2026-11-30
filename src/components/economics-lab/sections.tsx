import Link from "next/link";
import { ArrowRight, BarChart3, Calculator, Coins, TrendingUp, Factory, Gamepad2, type LucideIcon } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { ECON_TOOLS, type EconToolId } from "@/lib/economics-lab/catalogue";

const TOOL_ICONS: Record<EconToolId, LucideIcon> = {
  "demand-supply": TrendingUp,
  "price-index": Coins,
  "national-income": Calculator,
  "data-summary": BarChart3,
  "ppf-explorer": Factory,
};

export function EconLabHero() {
  return (
    <section className="border-b border-sage-200 bg-sage-50/70">
      <div className="container-page grid items-center gap-8 py-12 sm:py-16 lg:grid-cols-[1.2fr_0.8fr]">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.16em] text-brand-700">Explore · Experiment · Understand</p>
          <h1 className="mt-2 text-4xl font-extrabold sm:text-5xl">Economics Lab</h1>
          <p className="mt-4 max-w-2xl text-lg leading-8 text-forest-700">
            Understand how people, businesses and economies make choices. Experiment with markets, prices, production and national income using interactive activities.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <ButtonLink href="#games" size="lg"><Gamepad2 className="h-4 w-4" aria-hidden/> Explore economics games <ArrowRight className="h-4 w-4" aria-hidden/></ButtonLink>
            <ButtonLink href="#simulations" variant="secondary" size="lg">Explore simulations</ButtonLink>
          </div>
          <p className="mt-4 text-sm text-forest-600">Designed for Classes 9–12 · Learn concepts by changing variables and observing results</p>
        </div>
        <div className="rounded-3xl border border-sage-200 bg-white p-5 shadow-card">
          <p className="text-sm font-bold text-forest-900">What happens when…?</p>
          <div className="mt-4 space-y-3">
            {[['Prices rise','How does inflation affect purchasing power?'],['Demand increases','Where does the market equilibrium move?'],['Resources are limited','What must an economy give up?']].map(([a,b])=><div key={a} className="rounded-xl bg-sage-50 p-3"><p className="font-semibold text-forest-950">{a}</p><p className="mt-1 text-sm text-forest-600">{b}</p></div>)}
          </div>
        </div>
      </div>
    </section>
  );
}

export function EconToolCards() {
  return (
    <div className="container-page space-y-14 py-12">
      <section id="games" aria-labelledby="econ-games-h" className="scroll-mt-20">
        <div className="flex items-end justify-between gap-3"><div><p className="text-sm font-bold uppercase tracking-wider text-brand-700">Learn through play</p><h2 id="econ-games-h" className="mt-1 text-2xl font-extrabold sm:text-3xl">Economics Games</h2><p className="mt-1 max-w-2xl text-forest-600">Practise making economic decisions in a guided, low-stakes environment.</p></div></div>
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <Link href="/economics-lab/market-master" className="group rounded-2xl border border-sage-200 bg-white p-5 shadow-card transition hover:-translate-y-0.5 hover:shadow-lift">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-sage-100 text-brand-700"><Gamepad2 className="h-5 w-5"/></span>
            <h3 className="mt-3 text-lg font-bold">Market Master</h3><p className="mt-1 text-sm leading-6 text-forest-600">Make buying and selling decisions, manage budgets and costs, and discover how demand and supply shape market outcomes.</p><span className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-brand-700">Play game <ArrowRight className="h-4 w-4"/></span>
          </Link>
          <div className="rounded-2xl border border-dashed border-sage-300 bg-sage-50/50 p-5"><span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-forest-600"><BarChart3 className="h-5 w-5"/></span><h3 className="mt-3 text-lg font-bold">Economics in everyday life</h3><p className="mt-1 text-sm leading-6 text-forest-600">A future case-based challenge series: household budgets, consumer choices, market shocks and public policy. This is a planned expansion, not yet playable.</p><span className="mt-4 inline-block text-xs font-semibold text-forest-500">Planned activity series</span></div>
        </div>
      </section>
      <section id="simulations" aria-labelledby="econ-sim-h" className="scroll-mt-20">
        <p className="text-sm font-bold uppercase tracking-wider text-brand-700">Change the variables</p><h2 id="econ-sim-h" className="mt-1 text-2xl font-extrabold sm:text-3xl">Interactive Simulations</h2>
        <p className="mt-1 max-w-3xl text-forest-600">Start with the core economic models. Change inputs, observe outcomes and connect the result to the concept being studied.</p>
        <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {ECON_TOOLS.filter(t=>t.id!=="data-summary"&&t.id!=="price-index"&&t.id!=="national-income").map(tool=>{const Icon=TOOL_ICONS[tool.id];return <li key={tool.id}><Link href={tool.href} className="block h-full rounded-2xl border border-sage-200 bg-white p-5 shadow-card transition hover:shadow-lift"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-sage-100 text-brand-700"><Icon className="h-5 w-5"/></span><h3 className="mt-3 font-bold text-forest-950">{tool.title}</h3><p className="mt-1 text-sm leading-6 text-forest-600">{tool.description}</p><p className="mt-2 text-xs font-semibold text-forest-700">{tool.classes}</p><span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-brand-700">Open <ArrowRight className="h-4 w-4"/></span></Link></li>})}
        </ul>
      </section>
      <section aria-labelledby="econ-calcs-h"><p className="text-sm font-bold uppercase tracking-wider text-brand-700">Work with numbers</p><h2 id="econ-calcs-h" className="mt-1 text-2xl font-extrabold sm:text-3xl">Calculators & Data Tools</h2><p className="mt-1 max-w-3xl text-forest-600">Use these tools for statistics, price changes and national-income exercises. Example values are for practice, not official statistics.</p>
        <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{ECON_TOOLS.filter(t=>t.id==="data-summary"||t.id==="price-index"||t.id==="national-income").map(tool=>{const Icon=TOOL_ICONS[tool.id];return <li key={tool.id}><Link href={tool.href} className="block h-full rounded-2xl border border-sage-200 bg-white p-5 shadow-card transition hover:shadow-lift"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-sage-100 text-brand-700"><Icon className="h-5 w-5"/></span><h3 className="mt-3 font-bold text-forest-950">{tool.title}</h3><p className="mt-1 text-sm leading-6 text-forest-600">{tool.description}</p><p className="mt-2 text-xs font-semibold text-forest-700">{tool.classes}</p><span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-brand-700">Open <ArrowRight className="h-4 w-4"/></span></Link></li>})}</ul>
      </section>
      <p className="text-xs leading-5 text-forest-500">Educational models simplify real economies. Results depend on the assumptions shown in each activity; use dated official sources when interpreting real-world economic data.</p>
    </div>
  );
}
