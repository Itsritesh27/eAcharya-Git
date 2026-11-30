import Link from "next/link";
import {
  ArrowRight, BarChart3, Banknote, BookOpen, Calculator, Factory, Gamepad2,
  Globe2, Landmark, LineChart, PiggyBank, Scale, ShoppingBasket, TrendingUp,
  Users, Wallet, type LucideIcon,
} from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { ECON_TOOLS, type EconTool, type EconToolId } from "@/lib/economics-lab/catalogue";

const TOOL_ICONS: Record<EconToolId, LucideIcon> = {
  "demand-supply": TrendingUp,
  "price-index": LineChart,
  "national-income": Calculator,
  "data-summary": BarChart3,
  "ppf-explorer": Factory,
  "consumer-choice": ShoppingBasket,
  "circular-flow": Scale,
  "household-budget": Wallet,
  "banking-money": Banknote,
  "government-budget": Landmark,
  "trade-exchange": Globe2,
  "labour-market": Users,
  "development-indicators": LineChart,
  "global-economy-explorer": Globe2,
  "practical-workbook": BookOpen,
};

function ToolCard({ tool }: { tool: EconTool }) {
  const Icon = TOOL_ICONS[tool.id];
  return (
    <li>
      <Link href={tool.href} className="group flex h-full flex-col rounded-2xl border border-sage-200 bg-white p-5 shadow-card transition hover:-translate-y-0.5 hover:border-sage-300 hover:shadow-lift focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-sage-100 text-brand-700"><Icon className="h-5 w-5" aria-hidden /></span>
        <h3 className="mt-3 font-bold text-forest-950">{tool.title}</h3>
        <p className="mt-1 flex-1 text-sm leading-6 text-forest-600">{tool.description}</p>
        <p className="mt-3 text-xs font-semibold text-forest-700">{tool.classes}</p>
        <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-brand-700">Open activity <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" aria-hidden /></span>
      </Link>
    </li>
  );
}

function ToolSection({ id, eyebrow, title, description, tools }: { id: string; eyebrow: string; title: string; description: string; tools: readonly EconTool[] }) {
  if (!tools.length) return null;
  return <section id={id} aria-labelledby={`${id}-heading`} className="scroll-mt-20">
    <div><p className="text-sm font-bold uppercase tracking-wider text-brand-700">{eyebrow}</p><h2 id={`${id}-heading`} className="mt-1 text-2xl font-extrabold sm:text-3xl">{title}</h2><p className="mt-1 max-w-3xl text-forest-600">{description}</p></div>
    <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{tools.map((tool) => <ToolCard key={tool.id} tool={tool} />)}</ul>
  </section>;
}

export function EconLabHero() {
  return (
    <section className="border-b border-sage-200 bg-sage-50/70">
      <div className="container-page grid items-center gap-8 py-12 sm:py-16 lg:grid-cols-[1.2fr_0.8fr]">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.16em] text-brand-700">Explore · Experiment · Understand</p>
          <h1 className="mt-2 text-4xl font-extrabold tracking-tight text-forest-950 sm:text-5xl">Economics Lab</h1>
          <p className="mt-4 max-w-2xl text-lg leading-8 text-forest-700">Understand how people, businesses and economies make choices. Experiment with markets, money, budgets, production, employment and national income.</p>
          <div className="mt-6 flex flex-wrap gap-3"><ButtonLink href="/economics-lab/global-economy-explorer" size="lg">Explore world economies <Globe2 className="h-4 w-4" aria-hidden /><ArrowRight className="h-4 w-4" aria-hidden /></ButtonLink><ButtonLink href="#games" variant="secondary" size="lg">Play economics games</ButtonLink><ButtonLink href="#simulations" variant="secondary" size="lg">Explore simulations</ButtonLink></div>
          <p className="mt-4 text-sm text-forest-600">For Classes 9–12 · Interactive models · Practice tools · Practical reports</p>
        </div>
        <div className="rounded-3xl border border-sage-200 bg-white p-5 shadow-card">
          <div className="flex items-center gap-2 text-sm font-bold text-forest-900"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sage-100 text-brand-700"><PiggyBank className="h-5 w-5"/></span>What happens when…?</div>
          <div className="mt-4 space-y-3">{[["Prices rise","How does inflation affect purchasing power?"],["Demand increases","Where does market equilibrium move?"],["Resources are limited","What must an economy give up?"],["Government spends more","How does the budget balance change?"]].map(([a,b])=><div key={a} className="rounded-xl bg-sage-50 p-3"><p className="font-semibold text-forest-950">{a}</p><p className="mt-1 text-sm text-forest-600">{b}</p></div>)}</div>
        </div>
      </div>
    </section>
  );
}

export function EconToolCards() {
  const tools = ECON_TOOLS;
  return (
    <div className="container-page space-y-14 py-12">
      <section id="games" aria-labelledby="econ-games-heading" className="scroll-mt-20">
        <div><p className="text-sm font-bold uppercase tracking-wider text-brand-700">Learn through play</p><h2 id="econ-games-heading" className="mt-1 text-2xl font-extrabold sm:text-3xl">Economics Games & Challenges</h2><p className="mt-1 max-w-3xl text-forest-600">Practise making economic decisions in guided, low-stakes activities with instant feedback.</p></div>
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <Link href="/economics-lab/market-master" className="group rounded-2xl border border-sage-200 bg-white p-5 shadow-card transition hover:-translate-y-0.5 hover:shadow-lift"><span className="flex h-11 w-11 items-center justify-center rounded-xl bg-sage-100 text-brand-700"><Gamepad2 className="h-5 w-5"/></span><h3 className="mt-3 text-lg font-bold">Market Master</h3><p className="mt-1 text-sm leading-6 text-forest-600">Make buying and selling decisions, manage budgets and costs, and discover how demand and supply shape market outcomes.</p><span className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-brand-700">Play game <ArrowRight className="h-4 w-4"/></span></Link>
          <Link href="/economics-lab/case-challenge" className="group rounded-2xl border border-sage-200 bg-white p-5 shadow-card transition hover:-translate-y-0.5 hover:shadow-lift"><span className="flex h-11 w-11 items-center justify-center rounded-xl bg-sage-100 text-brand-700"><BookOpen className="h-5 w-5"/></span><h3 className="mt-3 text-lg font-bold">Economics Case Challenge</h3><p className="mt-1 text-sm leading-6 text-forest-600">Solve everyday situations involving scarcity, prices, inflation, national income, jobs and trade. Review explanations after every answer.</p><span className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-brand-700">Start challenge <ArrowRight className="h-4 w-4"/></span></Link>
        </div>
      </section>
      <ToolSection id="simulations" eyebrow="Change the variables" title="Interactive Simulations" description="Explore real country data alongside the core models of microeconomics, macroeconomics, development and international trade." tools={tools.filter((t)=>t.category==="simulation")}/>
      <ToolSection id="applied" eyebrow="Economics in daily life" title="Applied Economics Labs" description="Practise household budgeting, personal finance and money-related decisions through transparent examples." tools={tools.filter((t)=>t.category==="applied")}/>
      <ToolSection id="calculators" eyebrow="Work with numbers" title="Calculators & Data Tools" description="Use formulas step by step for statistics, inflation and national-income exercises. Practice values are not official statistics." tools={tools.filter((t)=>t.category==="calculator")}/>
      <ToolSection id="practicals" eyebrow="Prepare classroom work" title="Practical & Report Tools" description="Organise the objective, method, data, observations and conclusion for an economics practical record." tools={tools.filter((t)=>t.category==="practical")}/>
      <p className="border-t border-sage-200 pt-5 text-xs leading-5 text-forest-500">Educational models simplify real economies. Results depend on the assumptions shown in each activity. Real-world data should always include a source, observation year, unit and definition.</p>
    </div>
  );
}
