"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Flag, RotateCcw, Trophy, CheckCircle2, XCircle, Globe2, Sparkles } from "lucide-react";
import { Card, CardBody } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { recordLearningGameAttemptAction } from "@/lib/learning-games/attempt-actions";

type Country = { code: string; name: string };

// Difficulty increases from globally familiar countries to smaller and less familiar states.
const LEVELS: { title: string; subtitle: string; countries: Country[] }[] = [
  { title: "Level 1 · World-famous flags", subtitle: "Start with countries many students recognise.", countries: [
    { code: "in", name: "India" }, { code: "us", name: "United States" }, { code: "gb", name: "United Kingdom" }, { code: "cn", name: "China" }, { code: "jp", name: "Japan" }, { code: "fr", name: "France" }, { code: "de", name: "Germany" }, { code: "br", name: "Brazil" }, { code: "au", name: "Australia" }, { code: "ru", name: "Russia" }, { code: "ca", name: "Canada" }, { code: "it", name: "Italy" },
  ] },
  { title: "Level 2 · Well-known countries", subtitle: "A little more challenging: explore beyond the largest countries.", countries: [
    { code: "mx", name: "Mexico" }, { code: "za", name: "South Africa" }, { code: "kr", name: "South Korea" }, { code: "eg", name: "Egypt" }, { code: "tr", name: "Türkiye" }, { code: "sa", name: "Saudi Arabia" }, { code: "ar", name: "Argentina" }, { code: "es", name: "Spain" }, { code: "id", name: "Indonesia" }, { code: "th", name: "Thailand" }, { code: "ng", name: "Nigeria" }, { code: "nz", name: "New Zealand" },
  ] },
  { title: "Level 3 · Regional explorers", subtitle: "Look carefully at colours, symbols and patterns.", countries: [
    { code: "np", name: "Nepal" }, { code: "bt", name: "Bhutan" }, { code: "lk", name: "Sri Lanka" }, { code: "mm", name: "Myanmar" }, { code: "vn", name: "Vietnam" }, { code: "ph", name: "Philippines" }, { code: "ke", name: "Kenya" }, { code: "et", name: "Ethiopia" }, { code: "ma", name: "Morocco" }, { code: "cl", name: "Chile" }, { code: "pe", name: "Peru" }, { code: "gr", name: "Greece" },
  ] },
  { title: "Level 4 · Small states & island nations", subtitle: "The expert round: smaller countries and less familiar flags.", countries: [
    { code: "fj", name: "Fiji" }, { code: "to", name: "Tonga" }, { code: "ws", name: "Samoa" }, { code: "vu", name: "Vanuatu" }, { code: "ki", name: "Kiribati" }, { code: "nr", name: "Nauru" }, { code: "ad", name: "Andorra" }, { code: "li", name: "Liechtenstein" }, { code: "sm", name: "San Marino" }, { code: "mt", name: "Malta" }, { code: "sc", name: "Seychelles" }, { code: "mv", name: "Maldives" },
  ] },
];
const QUESTIONS_PER_LEVEL = 8;
const FLAG_URL = (code: string) => `https://flagcdn.com/w640/${code}.png`;

function shuffled<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j]!, copy[i]!];
  }
  return copy;
}

export function FlagChallengeGame() {
  const [started, setStarted] = useState(false);
  const [level, setLevel] = useState(0);
  const [questionNo, setQuestionNo] = useState(0);
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [finishedLevel, setFinishedLevel] = useState(false);
  const [completedAll, setCompletedAll] = useState(false);
  const [levelScore, setLevelScore] = useState(0);
  const [levelCorrectCount, setLevelCorrectCount] = useState(0);
  const [saveStatus, setSaveStatus] = useState<"idle" | "saving" | "saved" | "sign_in" | "not_student" | "failed">("idle");
  const [runId, setRunId] = useState(0);
  const levelStartedAtRef = useRef<number | null>(null);
  const savedLevelsRef = useRef<Set<number>>(new Set());

  const questions = useMemo(() => LEVELS.map((entry) => shuffled(entry.countries).slice(0, QUESTIONS_PER_LEVEL)), [runId]);
  const country = questions[level]?.[questionNo];
  const options = useMemo(() => {
    if (!country) return [];
    const others = LEVELS[level]!.countries.filter((item) => item.code !== country.code);
    return shuffled([country, ...shuffled(others).slice(0, 3)]);
  }, [country, level]);
  const isCorrect = selected !== null && selected === country?.code;

  function start() {
    savedLevelsRef.current = new Set();
    levelStartedAtRef.current = Date.now();
    setSaveStatus("idle");
    setLevelScore(0); setLevelCorrectCount(0);
    setRunId((value) => value + 1); setStarted(true); setLevel(0); setQuestionNo(0); setScore(0); setCorrectCount(0); setSelected(null); setFinishedLevel(false); setCompletedAll(false);
  }
  function choose(code: string) {
    if (selected || !country) return;
    setSelected(code);
    if (code === country.code) {
      setScore((value) => value + 100); setCorrectCount((value) => value + 1);
      setLevelScore((value) => value + 100); setLevelCorrectCount((value) => value + 1);
    }
  }
  function next() {
    if (questionNo < QUESTIONS_PER_LEVEL - 1) { setQuestionNo((value) => value + 1); setSelected(null); return; }
    if (level < LEVELS.length - 1) setFinishedLevel(true);
    else setCompletedAll(true);
  }
  function unlockNext() {
    setLevel((value) => value + 1); setQuestionNo(0); setSelected(null);
    levelStartedAtRef.current = Date.now();
    setLevelScore(0); setLevelCorrectCount(0); setSaveStatus("idle"); setFinishedLevel(false);
  }

  useEffect(() => {
    if (!finishedLevel && !completedAll) return;
    if (savedLevelsRef.current.has(level)) return;
    savedLevelsRef.current.add(level);
    setSaveStatus("saving");
    const durationSeconds = levelStartedAtRef.current === null ? 0 : Math.max(0, Math.floor((Date.now() - levelStartedAtRef.current) / 1000));
    void recordLearningGameAttemptAction({
      gameKey: "flag_challenge", mode: "practice", score: levelScore,
      correctCount: levelCorrectCount, questionCount: QUESTIONS_PER_LEVEL,
      levelNumber: level + 1, durationSeconds,
    }).then((result) => setSaveStatus(result.ok ? "saved" : result.reason === "sign_in" ? "sign_in" : result.reason === "student_only" ? "not_student" : "failed"))
      .catch(() => setSaveStatus("failed"));
  }, [finishedLevel, completedAll, level, levelScore, levelCorrectCount]);

  const saveMessage = saveStatus === "saving" ? "Saving this level…" : saveStatus === "saved" ? "Level progress saved to your account." : saveStatus === "sign_in" ? "Sign in as a student to sync progress across devices." : saveStatus === "not_student" ? "Only student accounts sync results. You can still play without syncing." : saveStatus === "failed" ? "This result could not sync. You can continue playing; try again after signing in or contact the administrator." : "";

  return (
    <main className="container-page py-8 sm:py-12">
      <Link href="/geography-lab" className="inline-flex items-center gap-2 text-sm font-semibold text-brand-700 hover:underline"><ArrowLeft className="h-4 w-4" /> Geography Lab</Link>
      <div className="mt-5 flex flex-wrap items-start justify-between gap-4">
        <div><div className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-brand-700"><Flag className="h-4 w-4" /> GeoLab · Country flags</div><h1 className="mt-2 text-3xl font-extrabold sm:text-4xl">Flag Challenge</h1><p className="mt-2 max-w-2xl text-forest-600">Look at the flag, choose the country from four options, earn points and unlock more difficult levels.</p></div>
        {started && <div className="flex gap-2"><div className="rounded-xl bg-sage-100 px-4 py-2 text-center"><div className="text-xs text-forest-600">Score</div><div className="text-xl font-extrabold text-forest-950">{score}</div></div><div className="rounded-xl bg-sage-100 px-4 py-2 text-center"><div className="text-xs text-forest-600">Correct</div><div className="text-xl font-extrabold text-forest-950">{correctCount}</div></div></div>}
      </div>

      {!started ? <div className="mt-8 grid gap-5 lg:grid-cols-[1.2fr_.8fr]">
        <Card className="overflow-hidden border-0 bg-gradient-to-br from-[#0b4936] to-[#16805b] text-white"><CardBody className="p-7 sm:p-9"><Globe2 className="h-8 w-8 text-emerald-100"/><h2 className="mt-5 text-3xl font-extrabold">Can you recognise the world?</h2><p className="mt-3 max-w-xl leading-7 text-emerald-50">Begin with familiar flags from countries such as India, the United States, China and Japan. As you progress, the game introduces smaller countries and island nations.</p><div className="mt-7 grid grid-cols-3 gap-3"><div className="rounded-xl bg-white/10 p-3"><div className="text-2xl font-extrabold">4</div><div className="text-xs text-emerald-100">Levels</div></div><div className="rounded-xl bg-white/10 p-3"><div className="text-2xl font-extrabold">32</div><div className="text-xs text-emerald-100">Questions</div></div><div className="rounded-xl bg-white/10 p-3"><div className="text-2xl font-extrabold">4</div><div className="text-xs text-emerald-100">Options each</div></div></div></CardBody></Card>
        <Card><CardBody className="p-6 sm:p-8"><h2 className="text-xl font-extrabold">Your mission</h2><div className="mt-5 space-y-4">{LEVELS.map((item, index) => <div key={item.title} className="flex gap-3"><div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sage-100 font-extrabold text-brand-700">{index + 1}</div><div><div className="font-bold text-forest-950">{item.title}</div><p className="text-sm text-forest-600">{item.subtitle}</p></div></div>)}</div><Button onClick={start} size="lg" className="mt-7 w-full">Start Level 1 <ArrowRight className="h-4 w-4"/></Button><p className="mt-3 text-center text-xs text-forest-500">Each level has 8 questions · Correct answer earns 100 points.</p></CardBody></Card>
      </div> : completedAll ? <Card className="mx-auto mt-8 max-w-2xl"><CardBody className="p-8 text-center"><Trophy className="mx-auto h-12 w-12 text-amber-500"/><h2 className="mt-4 text-2xl font-extrabold">World flag champion!</h2><p className="mt-2 text-forest-600">You completed all four levels and answered {correctCount} flags correctly.</p><div className="my-6 text-4xl font-extrabold text-brand-700">{score} points</div>{saveMessage && <p role="status" className="mb-4 text-sm text-forest-600">{saveMessage}</p>}<Button onClick={start} size="lg"><RotateCcw className="h-4 w-4"/> Play again</Button></CardBody></Card> : finishedLevel ? <Card className="mx-auto mt-8 max-w-2xl"><CardBody className="p-8 text-center"><Sparkles className="mx-auto h-12 w-12 text-amber-500"/><p className="mt-4 text-sm font-bold uppercase tracking-wide text-brand-700">Level {level + 1} completed</p><h2 className="mt-2 text-2xl font-extrabold">Ready for a harder challenge?</h2><p className="mt-2 text-forest-600">You have finished {LEVELS[level]!.title}. The next level introduces less familiar flags.</p>{saveMessage && <p role="status" className="mt-3 text-sm text-forest-600">{saveMessage}</p>}<Button onClick={unlockNext} size="lg" className="mt-6">Unlock Level {level + 2} <ArrowRight className="h-4 w-4"/></Button></CardBody></Card> : country ? <div className="mt-8 grid gap-5 lg:grid-cols-[1fr_300px]">
        <Card><CardBody className="p-5 sm:p-7"><div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-wide text-brand-700">{LEVELS[level]!.title}</p><h2 className="mt-1 text-xl font-extrabold">Which country does this flag belong to?</h2></div><span className="rounded-full bg-sage-100 px-3 py-1 text-sm font-semibold text-forest-700">Question {questionNo + 1} / {QUESTIONS_PER_LEVEL}</span></div><div className="my-7 flex min-h-48 items-center justify-center rounded-2xl border border-sage-200 bg-sage-50 p-5 sm:min-h-64"><img src={FLAG_URL(country.code)} alt="Flag to identify" width={640} height={427} className="h-auto max-h-52 w-auto max-w-full rounded-md object-contain shadow-lg sm:max-h-64"/></div><div className="grid gap-3 sm:grid-cols-2">{options.map((option, index) => { const chosen = selected === option.code; const right = selected !== null && option.code === country.code; return <button key={option.code} type="button" onClick={() => choose(option.code)} disabled={selected !== null} className={`flex min-h-14 items-center gap-3 rounded-xl border p-3 text-left font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 ${right ? "border-green-600 bg-green-50 text-green-900" : chosen ? "border-red-500 bg-red-50 text-red-900" : "border-sage-200 bg-white text-forest-900 hover:border-brand-400 hover:bg-sage-50 disabled:cursor-default"}`}><span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-sage-100 text-sm font-extrabold">{String.fromCharCode(65 + index)}</span>{option.name}{right && <CheckCircle2 className="ml-auto h-5 w-5 text-green-700"/>}{chosen && !right && <XCircle className="ml-auto h-5 w-5 text-red-600"/>}</button>; })}</div>{selected && <div className={`mt-5 rounded-xl p-4 ${isCorrect ? "bg-green-50 text-green-900" : "bg-red-50 text-red-900"}`}><div className="font-bold">{isCorrect ? "Correct! +100 points" : `Not quite. The correct answer is ${country.name}.`}</div><p className="mt-1 text-sm">{isCorrect ? "Great work. Keep going!" : "Remember the flag colours and symbols as you move to the next question."}</p><Button onClick={next} className="mt-3">{questionNo === QUESTIONS_PER_LEVEL - 1 ? (level === LEVELS.length - 1 ? "See results" : "Finish level") : "Next question"} <ArrowRight className="h-4 w-4"/></Button></div>}</CardBody></Card>
        <aside className="space-y-4"><Card><CardBody className="p-5"><div className="flex items-center gap-2 font-extrabold"><Trophy className="h-5 w-5 text-amber-500"/> Level progress</div><div className="mt-4 flex justify-between text-sm"><span>Level {level + 1} of {LEVELS.length}</span><span>{questionNo + (selected ? 1 : 0)} / {QUESTIONS_PER_LEVEL}</span></div><div className="mt-2 h-2 overflow-hidden rounded-full bg-sage-100"><div className="h-full rounded-full bg-brand-600 transition-all" style={{ width: `${((questionNo + (selected ? 1 : 0)) / QUESTIONS_PER_LEVEL) * 100}%` }}/></div><div className="mt-5 space-y-3">{LEVELS.map((item, index) => <div key={item.title} className={`flex items-center gap-2 text-sm ${index === level ? "font-bold text-brand-700" : index < level ? "text-green-700" : "text-forest-400"}`}><span className="flex h-6 w-6 items-center justify-center rounded-full bg-sage-100 text-xs">{index < level ? "✓" : index + 1}</span>{item.title.split("·")[1]}</div>)}</div></CardBody></Card><button onClick={start} className="flex w-full items-center justify-center gap-2 rounded-xl border border-sage-300 bg-white px-4 py-3 text-sm font-semibold text-forest-700 hover:bg-sage-50"><RotateCcw className="h-4 w-4"/> Restart game</button></aside>
      </div> : null}
    </main>
  );
}
