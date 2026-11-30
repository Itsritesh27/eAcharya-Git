"use client";

import { useMemo, useState, type ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, CheckCircle2, Download, RotateCcw } from "lucide-react";
import { calculateCompoundAmount, calculateConsumerBundle, calculateFiscalBalance, calculateLabourIndicators, calculateMonthlyEmi, calculateOpportunityCostOfFirst, calculateSimpleInterest, calculateTradeBalance } from "@/lib/economics-lab/expanded-calculations";

type SimulationId =
  | "consumer-choice"
  | "circular-flow"
  | "household-budget"
  | "banking-money"
  | "government-budget"
  | "trade-exchange"
  | "labour-market"
  | "development-indicators"
  | "practical-workbook";

const rupee = (value: number) => `₹${Math.round(value).toLocaleString("en-IN")}`;
const number = (value: number, digits = 1) => Number.isFinite(value) ? value.toLocaleString("en-IN", { maximumFractionDigits: digits, minimumFractionDigits: digits }) : "—";

function Frame({ title, subtitle, tags, children }: { title: string; subtitle: string; tags: string[]; children: ReactNode }) {
  return (
    <div className="container-page py-8 sm:py-10">
      <Link href="/economics-lab" className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 hover:underline"><ArrowLeft className="h-4 w-4" aria-hidden /> Economics Lab</Link>
      <div className="mt-4 max-w-4xl">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand-700">Interactive economics studio</p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-forest-950 sm:text-4xl">{title}</h1>
        <p className="mt-3 text-base leading-7 text-forest-700">{subtitle}</p>
        <div className="mt-3 flex flex-wrap gap-2">{tags.map((tag) => <span key={tag} className="rounded-full bg-sage-100 px-3 py-1 text-xs font-semibold text-forest-800">{tag}</span>)}</div>
      </div>
      <div className="mt-7">{children}</div>
    </div>
  );
}

function Panel({ title, children, className = "" }: { title: string; children: ReactNode; className?: string }) {
  return <section className={`rounded-2xl border border-sage-200 bg-white p-4 shadow-card sm:p-5 ${className}`}><h2 className="mb-4 text-base font-bold text-forest-950">{title}</h2>{children}</section>;
}

function Metric({ label, value, detail }: { label: string; value: string; detail?: string }) {
  return <div className="rounded-xl bg-sage-50 p-3"><p className="text-xs font-medium text-forest-600">{label}</p><p className="mt-1 text-xl font-extrabold tabular-nums text-forest-950">{value}</p>{detail ? <p className="mt-1 text-xs text-forest-600">{detail}</p> : null}</div>;
}

function Field({ label, value, onChange, min = 0, max = 1000000, step = 1, suffix, help }: { label: string; value: number; onChange: (value: number) => void; min?: number; max?: number; step?: number; suffix?: string; help?: string }) {
  return <label className="block text-sm"><span className="mb-1.5 block font-semibold text-forest-800">{label}</span><span className="flex items-center rounded-xl border border-sage-300 bg-white focus-within:ring-2 focus-within:ring-brand-500"><input type="number" inputMode="decimal" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Math.min(max, Math.max(min, Number(e.target.value) || 0)))} className="min-w-0 w-full rounded-xl px-3 py-2.5 text-forest-950 outline-none"/><span className="px-3 text-xs text-forest-500">{suffix ?? ""}</span></span>{help ? <span className="mt-1 block text-xs leading-5 text-forest-500">{help}</span> : null}</label>;
}

function Range({ label, value, onChange, min, max, step = 1, format = (n: number) => String(n) }: { label: string; value: number; onChange: (value: number) => void; min: number; max: number; step?: number; format?: (value: number) => string }) {
  return <label className="block"><span className="flex items-center justify-between gap-2 text-sm font-semibold text-forest-800"><span>{label}</span><span className="tabular-nums text-brand-700">{format(value)}</span></span><input aria-label={label} type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="mt-2 w-full accent-emerald-700"/></label>;
}

function Insight({ children }: { children: ReactNode }) {
  return <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-950"><strong>Think about it:</strong> {children}</div>;
}

export function ConsumerChoiceSimulator() {
  const [income, setIncome] = useState(1200);
  const [bookPrice, setBookPrice] = useState(120);
  const [snackPrice, setSnackPrice] = useState(40);
  const [books, setBooks] = useState(5);
  const [snacks, setSnacks] = useState(12);
  const bundle = calculateConsumerBundle({ income, firstPrice: bookPrice, secondPrice: snackPrice, firstQuantity: books, secondQuantity: snacks });
  const spending = bundle.spending;
  const budget = bundle.balance;
  const maxBooks = income / bookPrice;
  const maxSnacks = income / snackPrice;
  const x = 42 + Math.min(1.08, books / Math.max(1, maxBooks)) * 238;
  const y = 190 - Math.min(1.08, snacks / Math.max(1, maxSnacks)) * 150;
  const affordable = bundle.affordable;
  return <Frame title="Consumer Choice Simulator" subtitle="Explore how income and prices shape a consumer's budget and the combinations of goods they can afford. All values are classroom examples, not market quotations." tags={["Class 11 · Introductory Microeconomics", "Budget line", "Consumer choice"]}>
    <div className="grid gap-5 xl:grid-cols-[1.1fr_0.9fr]">
      <Panel title="Your budget line">
        <svg viewBox="0 0 310 225" role="img" aria-label="Budget line showing affordable combinations of books and snacks" className="w-full">
          <line x1="42" y1="190" x2="286" y2="190" stroke="#52645b" strokeWidth="1.5"/><line x1="42" y1="190" x2="42" y2="22" stroke="#52645b" strokeWidth="1.5"/>
          <line x1="42" y1="40" x2="280" y2="190" stroke="#08785A" strokeWidth="3" strokeLinecap="round"/>
          <line x1="42" y1={y} x2={x} y2={y} stroke="#D49B32" strokeDasharray="4 4"/><line x1={x} y1={y} x2={x} y2="190" stroke="#D49B32" strokeDasharray="4 4"/><circle cx={x} cy={y} r="6" fill={affordable ? "#08785A" : "#B45309"} stroke="white" strokeWidth="2"/>
          <text x="160" y="214" textAnchor="middle" fontSize="11" fill="#33443b">Books</text><text x="8" y="16" fontSize="11" fill="#33443b">Snacks</text><text x="45" y="202" fontSize="9" fill="#52645b">0</text><text x="275" y="202" fontSize="9" textAnchor="end" fill="#52645b">{number(maxBooks,0)}</text><text x="31" y="28" fontSize="9" fill="#52645b">{number(maxSnacks,0)}</text>
        </svg>
        <p className="mt-1 text-xs leading-5 text-forest-600">The line represents combinations that use the entire budget. Points below it are affordable; points beyond it exceed the budget.</p>
        <div className="mt-4 grid grid-cols-2 gap-3"><Metric label="Maximum books" value={number(maxBooks,1)}/><Metric label="Maximum snacks" value={number(maxSnacks,1)}/></div>
      </Panel>
      <div className="space-y-5">
        <Panel title="Change the economic conditions" ><div className="space-y-4"><Range label="Available income" value={income} onChange={setIncome} min={400} max={3000} step={100} format={rupee}/><Range label="Price per book" value={bookPrice} onChange={setBookPrice} min={20} max={300} step={10} format={rupee}/><Range label="Price per snack" value={snackPrice} onChange={setSnackPrice} min={10} max={150} step={5} format={rupee}/></div></Panel>
        <Panel title="Choose a consumption bundle"><div className="space-y-4"><Range label="Books selected" value={books} onChange={setBooks} min={0} max={30} format={(n)=>`${n} books`}/><Range label="Snacks selected" value={snacks} onChange={setSnacks} min={0} max={30} format={(n)=>`${n} snacks`}/><div className="grid grid-cols-2 gap-3"><Metric label="Total spending" value={rupee(spending)}/><Metric label="Budget remaining" value={rupee(budget)}/></div><p className={`rounded-xl p-3 text-sm font-semibold ${affordable ? "bg-emerald-50 text-emerald-800" : "bg-rose-50 text-rose-800"}`}>{affordable ? "This bundle is within the budget." : `This bundle exceeds the budget by ${rupee(Math.abs(budget))}.`}</p></div></Panel>
        <Insight>When the price of one good rises while income stays fixed, the budget line pivots inward on that good's axis. A higher income shifts the budget line outward, assuming prices do not change.</Insight>
      </div>
    </div>
  </Frame>;
}

export function CircularFlowExplorer() {
  const [sectors, setSectors] = useState<2|3|4>(2);
  const [consumption, setConsumption] = useState(600);
  const [saving, setSaving] = useState(100);
  const [tax, setTax] = useState(80);
  const [imports, setImports] = useState(60);
  const [investment, setInvestment] = useState(100);
  const [government, setGovernment] = useState(80);
  const [exports, setExports] = useState(60);
  const leakages = saving + (sectors >= 3 ? tax : 0) + (sectors >= 4 ? imports : 0);
  const injections = investment + (sectors >= 3 ? government : 0) + (sectors >= 4 ? exports : 0);
  const balance = injections - leakages;
  return <Frame title="Circular Flow of Income" subtitle="Follow how households, firms, government and the external sector exchange resources, goods, services and money." tags={["Class 12 · Macroeconomics", "Income flow", "Leakages and injections"]}>
    <div className="grid gap-5 lg:grid-cols-[1.15fr_0.85fr]">
      <Panel title="Choose the model">
        <div className="mb-5 flex flex-wrap gap-2">{([2,3,4] as const).map((n)=><button type="button" key={n} onClick={()=>setSectors(n)} className={`rounded-xl px-4 py-2 text-sm font-semibold ${sectors===n?"bg-brand-700 text-white":"border border-sage-300 bg-white text-forest-800"}`}>{n}-sector economy</button>)}</div>
        <svg viewBox="0 0 560 330" role="img" aria-label={`${sectors}-sector circular flow of income model`} className="w-full">
          <defs><marker id="flow-arrow" markerWidth="7" markerHeight="7" refX="5" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6" fill="#08785A"/></marker></defs>
          <rect x="20" y="95" width="150" height="80" rx="14" fill="#E4F2EA" stroke="#9DCBB1"/><text x="95" y="128" textAnchor="middle" fontSize="14" fontWeight="700" fill="#163d2d">Households</text><text x="95" y="149" textAnchor="middle" fontSize="11" fill="#426354">Consumers · owners</text>
          <rect x="390" y="95" width="150" height="80" rx="14" fill="#E4F2EA" stroke="#9DCBB1"/><text x="465" y="128" textAnchor="middle" fontSize="14" fontWeight="700" fill="#163d2d">Firms</text><text x="465" y="149" textAnchor="middle" fontSize="11" fill="#426354">Producers · employers</text>
          <path d="M175 112 H382" stroke="#08785A" strokeWidth="3" markerEnd="url(#flow-arrow)"/><text x="278" y="102" textAnchor="middle" fontSize="11" fill="#08785A">Consumption expenditure →</text>
          <path d="M385 158 H178" stroke="#D49B32" strokeWidth="3" markerEnd="url(#flow-arrow)"/><text x="280" y="177" textAnchor="middle" fontSize="11" fill="#946116">← Factor income (wages, rent, profit)</text>
          {sectors>=3 ? <><rect x="205" y="225" width="150" height="66" rx="12" fill="#FFF1D8" stroke="#E7C47F"/><text x="280" y="252" textAnchor="middle" fontSize="13" fontWeight="700" fill="#654414">Government</text><text x="280" y="270" textAnchor="middle" fontSize="10" fill="#7c5a28">Taxes · public spending</text><path d="M95 180 Q95 255 198 255" stroke="#B7791F" strokeWidth="2" fill="none" strokeDasharray="5 4"/><path d="M361 255 Q465 255 465 180" stroke="#08785A" strokeWidth="2" fill="none" strokeDasharray="5 4"/></> : null}
          {sectors>=4 ? <><rect x="20" y="225" width="150" height="66" rx="12" fill="#EAF1FB" stroke="#AFC7E7"/><text x="95" y="252" textAnchor="middle" fontSize="13" fontWeight="700" fill="#24466c">Rest of world</text><text x="95" y="270" textAnchor="middle" fontSize="10" fill="#456282">Imports · exports</text><path d="M175 258 H198" stroke="#08785A" strokeWidth="2"/><path d="M355 258 H380" stroke="#08785A" strokeWidth="2"/></> : null}
          <text x="280" y="35" textAnchor="middle" fontSize="12" fill="#52645b">Real flow: factors, goods and services</text><text x="280" y="205" textAnchor="middle" fontSize="10" fill="#08785A">Consumption expenditure: {rupee(consumption)}</text><text x="280" y="316" textAnchor="middle" fontSize="11" fill="#52645b">Money flow moves in the opposite direction to the real flow.</text>
        </svg>
        <p className="text-xs leading-5 text-forest-600">The drawing is a conceptual map, not a scale diagram. Select a larger model to add government and international transactions.</p>
      </Panel>
      <div className="space-y-5">
        <Panel title="Set the flows (illustrative units)"><div className="space-y-4"><Range label="Household consumption" value={consumption} onChange={setConsumption} min={100} max={1000} step={20}/><Range label="Saving (S)" value={saving} onChange={setSaving} min={0} max={300} step={10}/><Range label="Investment (I)" value={investment} onChange={setInvestment} min={0} max={300} step={10}/>{sectors>=3? <><Range label="Taxes (T)" value={tax} onChange={setTax} min={0} max={300} step={10}/><Range label="Government spending (G)" value={government} onChange={setGovernment} min={0} max={300} step={10}/></>:null}{sectors>=4?<><Range label="Imports (M)" value={imports} onChange={setImports} min={0} max={300} step={10}/><Range label="Exports (X)" value={exports} onChange={setExports} min={0} max={300} step={10}/></>:null}</div></Panel>
        <Panel title="Leakages and injections"><div className="grid grid-cols-2 gap-3"><Metric label="Leakages (S + T + M)" value={number(leakages,0)}/><Metric label="Injections (I + G + X)" value={number(injections,0)}/></div><div className={`mt-3 rounded-xl p-3 text-sm font-semibold ${Math.abs(balance)<0.01?"bg-emerald-50 text-emerald-800":balance>0?"bg-blue-50 text-blue-800":"bg-amber-50 text-amber-900"}`}>{Math.abs(balance)<0.01?"Illustrative leakages and injections are equal.":balance>0?`Injections exceed leakages by ${number(balance,0)}.`:`Leakages exceed injections by ${number(Math.abs(balance),0)}.`}</div></Panel>
        <Insight>In the simplified circular-flow identity, planned injections (investment, government spending and exports) are compared with leakages (saving, taxes and imports). The model helps explain national-income equilibrium under its assumptions.</Insight>
      </div>
    </div>
  </Frame>;
}

const budgetCategories = ["Housing", "Food", "Transport", "Education", "Healthcare", "Savings", "Other"] as const;
type BudgetCategory = typeof budgetCategories[number];
const budgetColors: Record<BudgetCategory,string> = { Housing:"#08785A", Food:"#3B82A0", Transport:"#D49B32", Education:"#8466AE", Healthcare:"#C46E6E", Savings:"#527C65", Other:"#8A9690" };
export function HouseholdBudgetChallenge() {
  const [income, setIncome] = useState(50000);
  const [amounts, setAmounts] = useState<Record<BudgetCategory,number>>({Housing:15000,Food:9000,Transport:4000,Education:5000,Healthcare:3000,Savings:6000,Other:4000});
  const total = budgetCategories.reduce((sum,key)=>sum+amounts[key],0);
  const balance = income-total;
  const change = (key: BudgetCategory, value:number) => setAmounts((current)=>({...current,[key]:value}));
  return <Frame title="Household Budget Challenge" subtitle="Plan a monthly household budget. Allocate limited income across needs, savings and other spending, then review the trade-offs." tags={["Class 9–10 · Everyday Economics", "Budget constraint", "Decision-making"]}>
    <div className="grid gap-5 xl:grid-cols-[0.9fr_1.1fr]">
      <div className="space-y-5"><Panel title="Set the monthly income"><Range label="Household income" value={income} onChange={setIncome} min={15000} max={120000} step={1000} format={rupee}/><div className="mt-4 grid grid-cols-2 gap-3"><Metric label="Income" value={rupee(income)}/><Metric label="Allocated" value={rupee(total)}/></div><div className={`mt-3 rounded-xl p-4 ${balance>=0?"bg-emerald-50":"bg-rose-50"}`}><p className="text-xs font-semibold text-forest-600">{balance>=0?"Money left after allocation":"Budget overshoot"}</p><p className={`mt-1 text-2xl font-extrabold tabular-nums ${balance>=0?"text-emerald-800":"text-rose-800"}`}>{rupee(Math.abs(balance))}</p><p className="mt-1 text-xs text-forest-600">{balance>=0?"You can allocate the remaining amount or keep it as a buffer.":"Reduce one or more categories until spending is within income."}</p></div></Panel><Panel title="Allocation snapshot"><div className="flex h-5 overflow-hidden rounded-full bg-sage-100" role="img" aria-label="Stacked household budget allocation">{budgetCategories.map((key)=><span key={key} style={{width:`${income?Math.max(0,amounts[key]/income*100):0}%`,backgroundColor:budgetColors[key]}} title={`${key}: ${rupee(amounts[key])}`}/>)}</div><div className="mt-3 grid grid-cols-2 gap-2">{budgetCategories.map((key)=><div key={key} className="flex items-center gap-2 text-xs text-forest-700"><span className="h-2.5 w-2.5 rounded-sm" style={{backgroundColor:budgetColors[key]}}/><span>{key}</span><strong className="ml-auto tabular-nums">{income?number(amounts[key]/income*100,0):0}%</strong></div>)}</div></Panel></div>
      <Panel title="Allocate the income"><div className="space-y-5">{budgetCategories.map((key)=><div key={key}><div className="mb-1.5 flex items-center justify-between gap-2"><label htmlFor={`budget-${key}`} className="text-sm font-semibold text-forest-800">{key}</label><span className="text-sm font-bold tabular-nums text-forest-950">{rupee(amounts[key])}</span></div><input id={`budget-${key}`} type="range" min={0} max={income} step={500} value={Math.min(income,amounts[key])} onChange={(e)=>change(key,Number(e.target.value))} className="w-full accent-emerald-700"/></div>)}</div><div className="mt-5 flex flex-wrap gap-2"><button type="button" className="rounded-xl border border-sage-300 px-3 py-2 text-sm font-semibold text-forest-800" onClick={()=>setAmounts({Housing:15000,Food:9000,Transport:4000,Education:5000,Healthcare:3000,Savings:6000,Other:4000})}>Reset example budget</button><button type="button" className="rounded-xl bg-brand-700 px-3 py-2 text-sm font-semibold text-white" onClick={()=>setAmounts((v)=>({...v,Other:Math.max(0,v.Other+balance)}))} disabled={balance<=0}>Allocate remainder to “Other”</button></div></Panel>
    </div>
    <div className="mt-5"><Insight>There is no single correct household budget. Needs, family size, location and priorities differ. The exercise is about making constraints visible and explaining the choices made.</Insight></div>
  </Frame>;
}

export function BankingMoneyLab() {
  const [mode,setMode]=useState<"simple"|"compound"|"loan">("compound");
  const [principal,setPrincipal]=useState(25000);
  const [rate,setRate]=useState(7);
  const [years,setYears]=useState(3);
  const [frequency,setFrequency]=useState(4);
  const n=frequency*years;
  const maturity=mode==="simple"?principal+calculateSimpleInterest(principal,rate,years):mode==="compound"?calculateCompoundAmount(principal,rate,years,frequency):principal;
  const interest=maturity-principal;
  const monthlyRate=rate/1200;
  const months=years*12;
  const emi=mode==="loan"?calculateMonthlyEmi(principal,rate,years):0;
  const loanTotal=emi*months;
  const schedule=useMemo(()=>{let bal=principal;return Array.from({length:Math.min(12,months)},(_,i)=>{const interestPart=bal*monthlyRate;const principalPart=Math.min(bal,Math.max(0,emi-interestPart));bal-=principalPart;return {month:i+1,emi,interest:interestPart,principal:principalPart,balance:Math.max(0,bal)};});},[principal,monthlyRate,emi,months]);
  return <Frame title="Banking and Money Lab" subtitle="Compare simple and compound interest, explore how compounding frequency matters, and estimate loan repayments. This is a learning calculator, not a bank quotation." tags={["Class 10–12 · Money and Banking", "Interest", "Credit"]}>
    <div className="grid gap-5 xl:grid-cols-[0.85fr_1.15fr]">
      <Panel title="Choose an activity"><div className="grid grid-cols-3 gap-2">{([{id:"simple",label:"Simple interest"},{id:"compound",label:"Compound interest"},{id:"loan",label:"Loan / EMI"}] as const).map(x=><button type="button" key={x.id} onClick={()=>setMode(x.id)} className={`rounded-xl px-2 py-3 text-xs font-bold sm:text-sm ${mode===x.id?"bg-brand-700 text-white":"border border-sage-300 text-forest-800"}`}>{x.label}</button>)}</div><div className="mt-5 space-y-4"><Field label={mode==="loan"?"Loan principal":"Principal amount"} value={principal} onChange={setPrincipal} min={1000} max={10000000} step={1000} suffix="₹"/><Field label="Annual interest rate" value={rate} onChange={setRate} min={0} max={30} step={0.25} suffix="%"/><Field label="Time period" value={years} onChange={setYears} min={1} max={30} suffix="years"/>{mode==="compound"?<label className="block text-sm font-semibold text-forest-800">Compounding frequency<select value={frequency} onChange={(e)=>setFrequency(Number(e.target.value))} className="mt-1.5 block w-full rounded-xl border border-sage-300 bg-white px-3 py-2.5"><option value={1}>Annually</option><option value={2}>Half-yearly</option><option value={4}>Quarterly</option><option value={12}>Monthly</option></select></label>:null}</div></Panel>
      <div className="space-y-5"><Panel title="Your calculation"><div className="grid gap-3 sm:grid-cols-2"><Metric label={mode==="loan"?"Estimated monthly EMI":"Amount after period"} value={mode==="loan"?rupee(emi):rupee(maturity)}/><Metric label={mode==="loan"?"Total interest payable":"Interest earned"} value={rupee(mode==="loan"?loanTotal-principal:interest)}/><Metric label="Principal" value={rupee(principal)}/><Metric label={mode==="loan"?"Total repayment":"Interest rate"} value={mode==="loan"?rupee(loanTotal):`${number(rate,2)}% p.a.`}/></div><p className="mt-4 rounded-xl bg-sage-50 p-3 text-sm leading-6 text-forest-700">{mode==="simple"?"Simple interest is calculated only on the original principal: SI = P × R × T / 100.":mode==="compound"?"Compound interest is calculated on the accumulated amount: A = P(1 + r/n)ⁿᵗ. More frequent compounding changes the result when the rate is positive.":"The EMI estimate assumes a fixed annual rate divided into monthly periods and equal end-of-month payments. Actual bank fees, rate resets and terms may differ."}</p></Panel>{mode==="loan"?<Panel title="First 12 months — illustrative repayment schedule"><div className="overflow-x-auto"><table className="w-full min-w-[440px] text-left text-xs"><thead><tr className="border-b border-sage-200 text-forest-600"><th className="py-2">Month</th><th>EMI</th><th>Interest</th><th>Principal</th><th>Balance</th></tr></thead><tbody>{schedule.map((r)=><tr key={r.month} className="border-b border-sage-100"><td className="py-2">{r.month}</td><td>{rupee(r.emi)}</td><td>{rupee(r.interest)}</td><td>{rupee(r.principal)}</td><td>{rupee(r.balance)}</td></tr>)}</tbody></table></div></Panel>:null}</div>
    </div>
  </Frame>;
}

export function GovernmentBudgetSimulator() {
  const [gdp,setGdp]=useState(30000000);
  const [tax,setTax]=useState(1800000);
  const [nonTax,setNonTax]=useState(300000);
  const [nonDebt,setNonDebt]=useState(150000);
  const [revenueSpend,setRevenueSpend]=useState(1700000);
  const [capitalSpend,setCapitalSpend]=useState(900000);
  const budgetResult=calculateFiscalBalance({taxRevenue:tax,nonTaxRevenue:nonTax,nonDebtCapitalReceipts:nonDebt,revenueExpenditure:revenueSpend,capitalExpenditure:capitalSpend,gdp});
  const receipts=budgetResult.receipts;
  const expenditure=budgetResult.expenditure;
  const deficit=budgetResult.fiscalDeficit;
  const pct=budgetResult.deficitToGdpPercent;
  const apply=(scenario:"recession"|"investment"|"relief")=>{if(scenario==="recession"){setTax(1500000);setRevenueSpend(1850000);setCapitalSpend(850000);}else if(scenario==="investment"){setTax(1800000);setRevenueSpend(1700000);setCapitalSpend(1250000);}else{setTax(1600000);setRevenueSpend(1700000);setCapitalSpend(900000);}};
  return <Frame title="Government Budget Simulator" subtitle="Explore public revenue, expenditure, fiscal balance and the financing requirement using a simplified hypothetical government budget." tags={["Class 12 · Macroeconomics", "Public finance", "Fiscal deficit"]}>
    <div className="grid gap-5 xl:grid-cols-[1fr_0.9fr]">
      <div className="space-y-5"><Panel title="Government receipts (₹ crore)"><div className="grid gap-4 sm:grid-cols-2"><Field label="Tax revenue" value={tax} onChange={setTax} min={0} max={10000000} step={50000}/><Field label="Non-tax revenue" value={nonTax} onChange={setNonTax} min={0} max={10000000} step={10000}/><Field label="Non-debt capital receipts" value={nonDebt} onChange={setNonDebt} min={0} max={10000000} step={10000}/><Field label="GDP (for ratio)" value={gdp} onChange={setGdp} min={100000} max={100000000} step={100000}/></div></Panel><Panel title="Government expenditure (₹ crore)"><div className="grid gap-4 sm:grid-cols-2"><Field label="Revenue expenditure" value={revenueSpend} onChange={setRevenueSpend} min={0} max={10000000} step={50000}/><Field label="Capital expenditure" value={capitalSpend} onChange={setCapitalSpend} min={0} max={10000000} step={50000}/></div></Panel><Panel title="Try a policy scenario"><div className="flex flex-wrap gap-2"><button type="button" onClick={()=>apply("recession")} className="rounded-xl border border-sage-300 px-3 py-2 text-sm font-semibold">Revenue slowdown</button><button type="button" onClick={()=>apply("investment")} className="rounded-xl border border-sage-300 px-3 py-2 text-sm font-semibold">Higher capital investment</button><button type="button" onClick={()=>apply("relief")} className="rounded-xl border border-sage-300 px-3 py-2 text-sm font-semibold">Tax relief</button></div><p className="mt-2 text-xs leading-5 text-forest-500">These are fictional parameter sets for comparing trade-offs, not predictions or policy recommendations.</p></Panel></div>
      <div className="space-y-5"><Panel title="Budget outcome"><div className="grid grid-cols-2 gap-3"><Metric label="Total receipts" value={number(receipts,0)}/><Metric label="Total expenditure" value={number(expenditure,0)}/><Metric label={deficit>=0?"Fiscal deficit":"Budget surplus"} value={number(Math.abs(deficit),0)} detail="₹ crore"/><Metric label="Deficit / GDP" value={`${number(pct,2)}%`}/></div><div className={`mt-4 rounded-xl p-4 text-sm leading-6 ${deficit>0?"bg-amber-50 text-amber-950":"bg-emerald-50 text-emerald-900"}`}>{deficit>0?`In this model, expenditure exceeds non-borrowed receipts by ${number(deficit,0)} crore. This is the financing gap.`:deficit<0?`In this model, receipts exceed expenditure by ${number(Math.abs(deficit),0)} crore.`:"The simplified budget is balanced."}</div><div className="mt-4 space-y-2"><div className="flex justify-between text-xs text-forest-600"><span>Receipts</span><strong>{number(receipts,0)}</strong></div><div className="h-3 overflow-hidden rounded-full bg-sage-100"><div className="h-full rounded-full bg-emerald-700" style={{width:`${Math.min(100,receipts/Math.max(1,receipts,expenditure)*100)}%`}}/></div><div className="flex justify-between text-xs text-forest-600"><span>Expenditure</span><strong>{number(expenditure,0)}</strong></div><div className="h-3 overflow-hidden rounded-full bg-sage-100"><div className="h-full rounded-full bg-amber-500" style={{width:`${Math.min(100,expenditure/Math.max(1,receipts,expenditure)*100)}%`}}/></div></div></Panel><Insight>In this simplified presentation, fiscal deficit is total expenditure minus revenue receipts and non-debt capital receipts. Borrowings finance the gap; they are not counted as non-debt receipts here. Consider the composition and purposes of spending, not only the size of the deficit.</Insight></div>
    </div>
  </Frame>;
}

export function TradeExchangeLab() {
  const [rate,setRate]=useState(84.5);
  const [usd,setUsd]=useState(100);
  const [exports,setExports]=useState(450000);
  const [imports,setImports]=useState(520000);
  const [aFood,setAFood]=useState(12); const [aCloth,setACloth]=useState(6);
  const [bFood,setBFood]=useState(8); const [bCloth,setBCloth]=useState(8);
  const net=calculateTradeBalance(exports,imports);
  const ocA=calculateOpportunityCostOfFirst(aFood,aCloth);
  const ocB=calculateOpportunityCostOfFirst(bFood,bCloth);
  const lowerFood=ocA<ocB?"Economy A":ocB<ocA?"Economy B":"Neither — equal opportunity cost";
  const lowerCloth=aCloth? aFood/aCloth:0; const lowerClothB=bCloth? bFood/bCloth:0;
  return <Frame title="International Trade and Exchange Lab" subtitle="Convert currencies using a rate you enter, compare exports and imports, and explore comparative advantage through opportunity cost." tags={["Class 11–12 · International Economics", "Exchange rate", "Trade balance"]}>
    <div className="grid gap-5 xl:grid-cols-2"><Panel title="Currency conversion"><div className="grid gap-4 sm:grid-cols-2"><Field label="Exchange rate" value={rate} onChange={setRate} min={0.01} max={1000} step={0.1} suffix="₹ / USD"/><Field label="Amount in USD" value={usd} onChange={setUsd} min={0} max={10000000} step={10} suffix="USD"/></div><div className="mt-4 rounded-xl bg-sage-50 p-4"><p className="text-xs text-forest-600">Illustrative converted amount</p><p className="mt-1 text-3xl font-extrabold tabular-nums text-forest-950">{rupee(usd*rate)}</p><p className="mt-1 text-xs text-forest-500">Using the exchange rate entered above. This is not a live market rate.</p></div></Panel><Panel title="Trade balance (₹ crore)"><div className="grid gap-4 sm:grid-cols-2"><Field label="Exports" value={exports} onChange={setExports} min={0} max={10000000} step={10000}/><Field label="Imports" value={imports} onChange={setImports} min={0} max={10000000} step={10000}/></div><div className={`mt-4 rounded-xl p-4 ${net>=0?"bg-emerald-50":"bg-amber-50"}`}><p className="text-xs text-forest-600">Net exports (X − M)</p><p className="mt-1 text-2xl font-extrabold tabular-nums">{number(net,0)} crore</p><p className="mt-1 text-sm">{net>0?"A trade surplus in this simplified goods-and-services example.":net<0?"A trade deficit in this simplified goods-and-services example.":"Exports and imports are equal."}</p></div></Panel><Panel title="Comparative advantage experiment"><p className="mb-4 text-sm leading-6 text-forest-600">Enter maximum output from the same resources in each economy. Opportunity costs are calculated as the amount of cloth forgone for one additional unit of food.</p><div className="grid gap-4 sm:grid-cols-2"><div className="space-y-3 rounded-xl bg-sage-50 p-3"><h3 className="font-bold">Economy A</h3><Field label="Maximum food" value={aFood} onChange={setAFood} min={1} max={100} suffix="units"/><Field label="Maximum cloth" value={aCloth} onChange={setACloth} min={1} max={100} suffix="units"/><Metric label="OC of 1 food" value={`${number(ocA,2)} cloth`}/></div><div className="space-y-3 rounded-xl bg-sage-50 p-3"><h3 className="font-bold">Economy B</h3><Field label="Maximum food" value={bFood} onChange={setBFood} min={1} max={100} suffix="units"/><Field label="Maximum cloth" value={bCloth} onChange={setBCloth} min={1} max={100} suffix="units"/><Metric label="OC of 1 food" value={`${number(ocB,2)} cloth`}/></div></div><p className="mt-4 rounded-xl border border-sage-200 p-3 text-sm leading-6 text-forest-800">Lower opportunity cost in food production: <strong>{lowerFood}</strong>. For cloth, compare {number(lowerCloth,2)} food per cloth in A with {number(lowerClothB,2)} in B.</p></Panel><Panel title="Interpret the result"><Insight>Comparative advantage depends on relative opportunity cost, not simply on which economy can produce more of everything. Actual trade patterns also depend on transport costs, institutions, preferences and policy.</Insight></Panel></div>
  </Frame>;
}

export function LabourMarketExplorer() {
  const [workingAge,setWorkingAge]=useState(75000);
  const [employed,setEmployed]=useState(52000);
  const [unemployed,setUnemployed]=useState(3000);
  const indicators=calculateLabourIndicators(workingAge,employed,unemployed);
  const valid=indicators!==null;
  const labourForce=indicators?.labourForce??0;
  const unemployment=indicators?.unemploymentRate??0;
  const participation=indicators?.participationRate??0;
  const employment=indicators?.employmentToPopulationRatio??0;
  return <Frame title="Employment and Labour Market Explorer" subtitle="Calculate labour-force participation, unemployment and the employment-to-population ratio from a simplified set of population counts." tags={["Class 10–12 · Employment", "Labour force", "Rates and ratios"]}>
    <div className="grid gap-5 lg:grid-cols-[0.9fr_1.1fr]"><Panel title="Enter the population counts"><div className="space-y-4"><Field label="Working-age population" value={workingAge} onChange={setWorkingAge} min={1} max={10000000} step={1000} suffix="persons"/><Field label="Employed persons" value={employed} onChange={setEmployed} min={0} max={10000000} step={500} suffix="persons"/><Field label="Unemployed persons actively seeking / available for work" value={unemployed} onChange={setUnemployed} min={0} max={10000000} step={100} suffix="persons"/></div><div className="mt-4 rounded-xl bg-sage-50 p-3 text-sm leading-6 text-forest-700">Labour force = employed + unemployed persons, using the definition represented by the inputs. People outside the labour force are not counted as unemployed in this simplified calculation.</div>{!valid?<p className="mt-3 rounded-xl bg-rose-50 p-3 text-sm font-semibold text-rose-800">The employed and unemployed counts together cannot exceed the working-age population. Correct the inputs to continue.</p>:null}</Panel><div className="space-y-5"><Panel title="Calculated indicators"><div className="grid gap-3 sm:grid-cols-2"><Metric label="Labour force" value={valid?labourForce.toLocaleString("en-IN"):"Check inputs"}/><Metric label="Unemployment rate" value={valid?`${number(unemployment,2)}%`:"—"} detail="Unemployed ÷ labour force × 100"/><Metric label="Labour-force participation" value={valid?`${number(participation,2)}%`:"—"} detail="Labour force ÷ working-age population × 100"/><Metric label="Employment-to-population ratio" value={valid?`${number(employment,2)}%`:"—"} detail="Employed ÷ working-age population × 100"/></div></Panel><Panel title="Population distribution"><div className="space-y-3">{[{name:"Employed",n:employed,color:"bg-emerald-700"},{name:"Unemployed",n:unemployed,color:"bg-amber-500"},{name:"Outside labour force",n:Math.max(0,indicators?.outsideLabourForce??0),color:"bg-slate-400"}].map(x=><div key={x.name}><div className="mb-1 flex justify-between text-xs"><span>{x.name}</span><strong>{x.n.toLocaleString("en-IN")}</strong></div><div className="h-3 overflow-hidden rounded-full bg-sage-100"><div className={`h-full ${x.color}`} style={{width:`${valid?x.n/workingAge*100:0}%`}}/></div></div>)}</div></Panel><Insight>Always check the statistical definition, age range, reference period and survey method before comparing labour-market rates across regions or years. The same label can be measured differently by different statistical systems.</Insight></div></div>
  </Frame>;
}

export function DevelopmentIndicatorsExplorer() {
  const [a,setA]=useState({income:150000,life:72,literacy:82,school:91});
  const [b,setB]=useState({income:90000,life:68,literacy:74,school:85});
  const indicators=[{key:"income" as const,label:"Per-capita income",max:250000,unit:"₹ / year"},{key:"life" as const,label:"Life expectancy",max:100,unit:"years"},{key:"literacy" as const,label:"Literacy rate",max:100,unit:"%"},{key:"school" as const,label:"School enrolment",max:100,unit:"%"}];
  return <Frame title="Development Indicators Practice Comparison" subtitle="Compare two illustrative regions using income and social indicators. Learn why development is multidimensional and why a single number cannot describe quality of life." tags={["Class 10 · Development", "Human development", "Data interpretation"]}>
    <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm leading-6 text-amber-950"><strong>Data note:</strong> The starting figures below are fictional practice values, not data for real countries or states. Replace them with dated, sourced values for a real comparison.</div>
    <div className="grid gap-5 lg:grid-cols-2">{([{id:"a",name:"Region A",data:a,set:setA},{id:"b",name:"Region B",data:b,set:setB}] as const).map((region)=><Panel key={region.id} title={region.name}><div className="space-y-4">{indicators.map((i)=><Field key={i.key} label={`${i.label} (${i.unit})`} value={region.data[i.key]} onChange={(v)=>region.set((old)=>({...old,[i.key]:v}))} min={0} max={i.max} step={i.key==="income"?1000:1}/>)}</div></Panel>)}</div>
    <Panel title="Compare the indicators"><div className="space-y-5">{indicators.map((i)=><div key={i.key}><div className="mb-2 flex flex-wrap justify-between gap-2 text-sm"><strong>{i.label}</strong><span className="text-forest-600">A: {number(a[i.key],0)} · B: {number(b[i.key],0)}</span></div><div className="space-y-2"><div className="flex items-center gap-2"><span className="w-4 text-xs font-bold">A</span><div className="h-3 flex-1 overflow-hidden rounded-full bg-sage-100"><div className="h-full rounded-full bg-emerald-700" style={{width:`${a[i.key]/i.max*100}%`}}/></div></div><div className="flex items-center gap-2"><span className="w-4 text-xs font-bold">B</span><div className="h-3 flex-1 overflow-hidden rounded-full bg-sage-100"><div className="h-full rounded-full bg-sky-600" style={{width:`${b[i.key]/i.max*100}%`}}/></div></div></div></div>)}</div></Panel>
    <Insight>Look for differences across several dimensions. Higher average income alone does not show how income is distributed, whether public services are accessible, or how people experience well-being. Cite the source and year when using real statistics.</Insight>
  </Frame>;
}

export function PracticalWorkbook() {
  const [title,setTitle]=useState("A study of household expenditure");
  const [className,setClassName]=useState("Class 11");
  const [objective,setObjective]=useState("To classify household expenditure and examine how limited income is allocated.");
  const [method,setMethod]=useState("Prepare a simple monthly budget table. Group spending into essential needs, education, health, transport, savings and other items.");
  const [observations,setObservations]=useState("Housing and food form a large share of the illustrative budget. Savings change when essential expenses increase.");
  const [conclusion,setConclusion]=useState("A household budget shows how income constraints require choices and trade-offs.");
  const [values,setValues]=useState("Category,Amount (₹)\nHousing,15000\nFood,9000\nTransport,4000\nEducation,5000\nHealthcare,3000\nSavings,6000\nOther,4000");
  const print=()=>window.print();
  return <Frame title="Economics Practical Workbook" subtitle="Prepare a structured practical record for a classroom activity. Add the objective, method, observations and conclusion, then print or save as PDF." tags={["Class 9–12 · Practical work", "Report writing", "Reflection"]}>
    <div className="grid gap-5 xl:grid-cols-[0.95fr_1.05fr]"><Panel title="Build your practical record"><div className="space-y-4"><FieldText label="Practical title" value={title} onChange={setTitle}/><FieldText label="Class / course" value={className} onChange={setClassName}/><FieldText label="Objective" value={objective} onChange={setObjective} multiline/><FieldText label="Method / procedure" value={method} onChange={setMethod} multiline/><FieldText label="Data / observation table (plain text or CSV)" value={values} onChange={setValues} multiline rows={7}/><FieldText label="Key observations" value={observations} onChange={setObservations} multiline/><FieldText label="Conclusion" value={conclusion} onChange={setConclusion} multiline/><button type="button" onClick={print} className="inline-flex items-center gap-2 rounded-xl bg-brand-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-800"><Download className="h-4 w-4"/> Print / Save as PDF</button><p className="text-xs leading-5 text-forest-500">Your text is processed in this browser tab. It is not submitted to the school or stored in the platform database.</p></div></Panel><section id="practical-print" className="rounded-2xl border border-sage-200 bg-white p-6 shadow-card"><div className="mx-auto max-w-2xl"><p className="text-center text-xs font-bold uppercase tracking-wider text-brand-700">eAcharya · Economics Lab</p><h2 className="mt-2 text-center text-2xl font-extrabold">{title || "Untitled practical"}</h2><p className="mt-1 text-center text-sm text-forest-600">{className}</p><div className="mt-6 space-y-4 text-sm leading-7"><div><h3 className="font-bold">Objective</h3><p className="whitespace-pre-wrap">{objective}</p></div><div><h3 className="font-bold">Method / Procedure</h3><p className="whitespace-pre-wrap">{method}</p></div><div><h3 className="font-bold">Data / Observations</h3><pre className="mt-1 whitespace-pre-wrap rounded-lg bg-sage-50 p-3 font-sans text-xs leading-5">{values}</pre></div><div><h3 className="font-bold">Key observations</h3><p className="whitespace-pre-wrap">{observations}</p></div><div><h3 className="font-bold">Conclusion</h3><p className="whitespace-pre-wrap">{conclusion}</p></div></div><p className="mt-8 border-t border-sage-200 pt-3 text-xs text-forest-500">Name: ____________________　Date: _______________</p></div></section></div>
    <style jsx global>{`@media print { body * { visibility: hidden !important; } #practical-print, #practical-print * { visibility: visible !important; } #practical-print { position: absolute; inset: 0; width: 100%; border: 0; box-shadow: none; } header, footer { display: none !important; } @page { margin: 16mm; } }`}</style>
  </Frame>;
}

function FieldText({label,value,onChange,multiline=false,rows=3}:{label:string;value:string;onChange:(v:string)=>void;multiline?:boolean;rows?:number}) {
  return <label className="block text-sm"><span className="mb-1.5 block font-semibold text-forest-800">{label}</span>{multiline?<textarea rows={rows} value={value} onChange={(e)=>onChange(e.target.value)} className="w-full rounded-xl border border-sage-300 bg-white px-3 py-2.5 text-forest-950 outline-none focus:ring-2 focus:ring-brand-500"/>:<input value={value} onChange={(e)=>onChange(e.target.value)} className="w-full rounded-xl border border-sage-300 bg-white px-3 py-2.5 text-forest-950 outline-none focus:ring-2 focus:ring-brand-500"/>}</label>;
}

const scenarios = [
  {question:"A student's monthly allowance remains the same, but the price of notebooks increases. What happens to the student's real purchasing power, other things equal?",choices:["It increases","It decreases","It stays exactly the same","It becomes unlimited"],answer:1,why:"With a fixed nominal allowance, a higher price means fewer notebooks or other goods can be purchased. Real purchasing power falls."},
  {question:"A farmer uses a field to grow wheat instead of pulses. The value of the pulses that could have been grown is the…",choices:["Fixed cost","Opportunity cost","Sunk cost","Transfer payment"],answer:1,why:"Opportunity cost is the value of the next-best alternative forgone when a choice is made."},
  {question:"A market price is below the equilibrium price. In the standard demand-and-supply model, what is likely to occur?",choices:["A surplus","A shortage","No buyers","Supply becomes zero"],answer:1,why:"At a price below equilibrium, quantity demanded exceeds quantity supplied, creating a shortage."},
  {question:"The price of a basket rises from ₹1,000 to ₹1,080. What is the percentage increase in the basket price?",choices:["0.8%","8%","80%","108%"],answer:1,why:"The increase is ₹80. ₹80 divided by ₹1,000 and multiplied by 100 equals 8%."},
  {question:"Which item is counted as investment in the expenditure approach to GDP?",choices:["A household buying a used chair","A firm purchasing a new machine","A student buying lunch","A gift of cash between relatives"],answer:1,why:"Purchase of a newly produced capital good by a firm is gross domestic capital formation (investment). Used goods and pure transfers are not current production."},
  {question:"A person is without work, is available for work and is actively seeking work. Under the simplified labour-force definition, this person is…",choices:["Employed","Unemployed","Outside the labour force","A capital good"],answer:1,why:"The simplified definition counts people without work who are available and actively seeking work as unemployed members of the labour force."},
  {question:"Government expenditure is ₹12 lakh crore and non-borrowed receipts are ₹10 lakh crore. What is the fiscal deficit in this simplified example?",choices:["₹2 lakh crore","₹10 lakh crore","₹12 lakh crore","₹22 lakh crore"],answer:0,why:"Fiscal deficit = total expenditure minus non-borrowed receipts = ₹12 − ₹10 = ₹2 lakh crore."},
  {question:"Country A gives up 2 units of cloth to produce 1 unit of wheat. Country B gives up 4 units of cloth for 1 unit of wheat. Which has comparative advantage in wheat?",choices:["Country A","Country B","Both equally","Cannot be inferred from opportunity cost"],answer:0,why:"Country A has the lower opportunity cost of wheat (2 rather than 4 units of cloth)."},
  {question:"If a bank pays interest on both the original deposit and accumulated interest, the calculation is known as…",choices:["Simple interest","Compound interest","Trade balance","Fiscal deficit"],answer:1,why:"Compound interest is calculated on principal plus interest accumulated in previous periods."},
  {question:"Exports are ₹500 crore and imports are ₹650 crore. What is the trade balance (exports minus imports)?",choices:["₹150 crore surplus","₹150 crore deficit","₹1,150 crore surplus","Zero"],answer:1,why:"₹500 − ₹650 = −₹150 crore, which is a trade deficit in this simplified example."},
];

export function EconomicsCaseChallenge() {
  const [index,setIndex]=useState(0);
  const [selected,setSelected]=useState<number|null>(null);
  const [answers,setAnswers]=useState<number[]>([]);
  const [finished,setFinished]=useState(false);
  const current=scenarios[index] ?? scenarios[0]!;
  const score=answers.reduce((sum,answer,i)=>sum+(answer===scenarios[i]?.answer?1:0),0);
  const choose=(choice:number)=>{if(selected!==null)return;setSelected(choice);setAnswers((old)=>{const copy=[...old];copy[index]=choice;return copy;});};
  const next=()=>{if(index===scenarios.length-1){setFinished(true);}else{setIndex(index+1);setSelected(null);}};
  const restart=()=>{setIndex(0);setSelected(null);setAnswers([]);setFinished(false);};
  return <Frame title="Economics Case Challenge" subtitle="Test your understanding through everyday economic situations. Read each case, choose an answer and review the explanation before moving on." tags={["Classes 9–12 · Mixed revision", "10 questions", "Instant feedback"]}>
    <div className="mx-auto max-w-3xl"><Panel title={finished?"Your challenge result":`Question ${index+1} of ${scenarios.length}`}>
      {finished?<div className="py-5 text-center"><span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-800"><CheckCircle2 className="h-7 w-7"/></span><p className="mt-4 text-sm font-semibold text-forest-600">Final score</p><p className="mt-1 text-5xl font-extrabold text-forest-950">{score}/{scenarios.length}</p><p className="mx-auto mt-3 max-w-md text-sm leading-6 text-forest-700">{score>=8?"Excellent work. You can explain most of these economic ideas.":score>=5?"Good progress. Review the explanations for the concepts you missed.":"Use the explanations to revise, then try the challenge again."}</p><button type="button" onClick={restart} className="mt-5 inline-flex items-center gap-2 rounded-xl bg-brand-700 px-4 py-2.5 text-sm font-semibold text-white"><RotateCcw className="h-4 w-4"/> Try again</button><div className="mt-6 space-y-3 text-left">{scenarios.map((q,i)=><div key={q.question} className="rounded-xl border border-sage-200 p-3"><p className="text-xs font-bold text-forest-500">QUESTION {i+1} · {answers[i]===q.answer?"CORRECT":"REVIEW"}</p><p className="mt-1 text-sm font-semibold">{q.question}</p><p className="mt-1 text-xs leading-5 text-forest-600">{q.why}</p></div>)}</div></div>:<><div className="mb-5 h-2 overflow-hidden rounded-full bg-sage-100"><div className="h-full rounded-full bg-brand-700 transition-all" style={{width:`${(index+1)/scenarios.length*100}%`}}/></div><p className="text-lg font-bold leading-7 text-forest-950">{current.question}</p><div className="mt-5 space-y-2">{current.choices.map((choice,i)=>{const isCorrect=i===current.answer;const isPicked=selected===i;return <button type="button" key={choice} onClick={()=>choose(i)} disabled={selected!==null} className={`block w-full rounded-xl border p-3 text-left text-sm font-medium transition ${selected!==null&&isCorrect?"border-emerald-400 bg-emerald-50 text-emerald-900":isPicked?"border-rose-300 bg-rose-50 text-rose-900":"border-sage-200 bg-white text-forest-800 hover:bg-sage-50"}`}><span className="mr-2 font-bold">{String.fromCharCode(65+i)}.</span>{choice}</button>;})}</div>{selected!==null?<div className={`mt-4 rounded-xl p-4 text-sm leading-6 ${selected===current.answer?"bg-emerald-50 text-emerald-900":"bg-amber-50 text-amber-950"}`}><p className="font-bold">{selected===current.answer?"Correct!":"Not quite — review the idea."}</p><p className="mt-1">{current.why}</p></div>:<p className="mt-4 text-xs text-forest-500">Choose one answer to reveal the explanation.</p>}<div className="mt-5 flex items-center justify-between"><span className="text-xs text-forest-500">Answered: {answers.filter((a)=>a!==undefined).length}/{scenarios.length}</span><button type="button" onClick={next} disabled={selected===null} className="inline-flex items-center gap-2 rounded-xl bg-brand-700 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-40">{index===scenarios.length-1?"Finish challenge":"Next question"}<ArrowRight className="h-4 w-4"/></button></div></>}
    </Panel></div>
  </Frame>;
}

export type ExpandedSimulationId = SimulationId;
export function ExpandedSimulation({ id }: { id: ExpandedSimulationId }) {
  switch(id) {
    case "consumer-choice": return <ConsumerChoiceSimulator/>;
    case "circular-flow": return <CircularFlowExplorer/>;
    case "household-budget": return <HouseholdBudgetChallenge/>;
    case "banking-money": return <BankingMoneyLab/>;
    case "government-budget": return <GovernmentBudgetSimulator/>;
    case "trade-exchange": return <TradeExchangeLab/>;
    case "labour-market": return <LabourMarketExplorer/>;
    case "development-indicators": return <DevelopmentIndicatorsExplorer/>;
    case "practical-workbook": return <PracticalWorkbook/>;
  }
}
