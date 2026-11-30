"use client";

import { useMemo, useState } from "react";

/** A small, illustrative production-possibility model for classroom exploration. */
export function PpfExplorer() {
  const [food, setFood] = useState(60);
  const [capacity, setCapacity] = useState(100);
  const maxFood = capacity;
  const maxCloth = capacity;
  const effectiveFood = Math.min(food, capacity);
  const cloth = Math.sqrt(Math.max(0, capacity * capacity - effectiveFood * effectiveFood));
  const status = food * food + cloth * cloth > capacity * capacity + 0.5 ? "Beyond current capacity" : "On the frontier";
  const points = useMemo(() => Array.from({ length: 41 }, (_, i) => {
    const x = (i / 40) * 100;
    const y = Math.sqrt(Math.max(0, 10000 - x * x));
    return `${40 + x * 2.2},${205 - y * 1.75}`;
  }).join(" "), []);
  const x = 40 + (effectiveFood / capacity) * 220;
  const y = 205 - (cloth / capacity) * 175;
  return (
    <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
      <div className="rounded-2xl border border-sage-200 bg-white p-4 sm:p-6">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div><p className="text-sm font-semibold text-forest-950">Production possibility frontier</p><p className="text-xs text-forest-600">Illustrative model: two goods, fixed resources and technology</p></div>
          <span className="rounded-full bg-sage-100 px-3 py-1 text-xs font-semibold text-forest-800">{status}</span>
        </div>
        <svg viewBox="0 0 300 235" role="img" aria-label="Production possibility frontier showing combinations of food and cloth" className="w-full">
          <line x1="40" y1="205" x2="275" y2="205" stroke="currentColor" className="text-forest-700" strokeWidth="1.5" />
          <line x1="40" y1="205" x2="40" y2="18" stroke="currentColor" className="text-forest-700" strokeWidth="1.5" />
          <polyline points={points} fill="none" stroke="#08785A" strokeWidth="3.5" strokeLinecap="round" />
          <line x1={x} y1={y} x2={x} y2="205" stroke="#D49B32" strokeDasharray="4 4" />
          <line x1="40" y1={y} x2={x} y2={y} stroke="#D49B32" strokeDasharray="4 4" />
          <circle cx={x} cy={y} r="6" fill="#D49B32" stroke="white" strokeWidth="2" />
          <text x="160" y="229" textAnchor="middle" fontSize="11" fill="currentColor">Food</text>
          <text x="12" y="16" fontSize="11" fill="currentColor">Cloth</text>
          <text x="43" y="218" fontSize="9" fill="currentColor">0</text>
          <text x="264" y="218" fontSize="9" fill="currentColor">{maxFood}</text>
          <text x="22" y="30" fontSize="9" fill="currentColor">{maxCloth}</text>
        </svg>
        <p className="mt-2 text-xs leading-5 text-forest-600">Move the food allocation. The model shows the maximum cloth output possible with the remaining resources.</p>
      </div>
      <div className="space-y-5 rounded-2xl border border-sage-200 bg-white p-4 sm:p-6">
        <div><label htmlFor="ppf-capacity" className="mb-2 block text-sm font-semibold">Available productive capacity: {capacity}</label><input id="ppf-capacity" type="range" min="60" max="140" step="5" value={capacity} onChange={e=>setCapacity(Number(e.target.value))} className="w-full accent-emerald-700"/><p className="text-xs text-forest-600">Simulate a change in resources or technology.</p></div>
        <div><label htmlFor="ppf-food" className="mb-2 block text-sm font-semibold">Food production: {food}</label><input id="ppf-food" type="range" min="0" max={capacity} step="1" value={effectiveFood} onChange={e=>setFood(Number(e.target.value))} className="w-full accent-emerald-700"/></div>
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-xl bg-sage-50 p-3"><p className="text-xs text-forest-600">Food</p><p className="text-2xl font-bold tabular-nums">{effectiveFood}</p></div>
          <div className="rounded-xl bg-sage-50 p-3"><p className="text-xs text-forest-600">Cloth</p><p className="text-2xl font-bold tabular-nums">{cloth.toFixed(1)}</p></div>
        </div>
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm leading-6 text-amber-950"><strong>Think about it:</strong> Increasing food production reduces the resources available for cloth. This trade-off is the opportunity cost. An outward shift in the frontier represents greater productive capacity.</div>
        <button type="button" onClick={()=>{setFood(60);setCapacity(100)}} className="text-sm font-semibold text-brand-700 hover:underline">Reset simulation</button>
      </div>
    </div>
  );
}
