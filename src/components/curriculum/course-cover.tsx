import { useId } from "react";
import { cn } from "@/lib/utils/cn";

export type CourseCoverSubject = { name?: string | null; slug?: string | null } | null | undefined;

type Props = {
  grade?: number | null;
  subject?: CourseCoverSubject;
  thumbnailUrl?: string | null;
  courseTitle?: string | null;
  className?: string;
};

const ROMAN: Record<number, string> = { 9: "IX", 10: "X", 11: "XI", 12: "XII" };

function getSubjectKind(subject?: CourseCoverSubject) {
  const value = `${subject?.slug ?? ""} ${subject?.name ?? ""}`.toLowerCase();
  if (value.includes("geograph")) return "geography" as const;
  if (value.includes("econom")) return "economics" as const;
  return "general" as const;
}

/** Original, subject-aware vector artwork used wherever a course cover is needed. */
export function CourseCover({ grade, subject, thumbnailUrl, courseTitle, className }: Props) {
  const reactId = useId();
  const id = reactId.replace(/:/g, "");
  const kind = getSubjectKind(subject);
  const titleKey = (courseTitle ?? "").toLowerCase();
  const artMode = kind === "geography"
    ? titleKey.includes("human") || titleKey.includes("people") ? "settlement" : titleKey.includes("physical") ? "terrain" : titleKey.includes("contemporary") || titleKey.includes("india") ? "regional" : "globe"
    : kind === "economics"
      ? titleKey.includes("statistics") ? "statistics" : titleKey.includes("macro") || titleKey.includes("national income") ? "macro" : titleKey.includes("micro") || titleKey.includes("market") ? "micro" : titleKey.includes("development") ? "development" : "village"
      : "general";
  const subjectLabel = subject?.name?.trim() || (kind === "geography" ? "Geography" : kind === "economics" ? "Economics" : "Learning pathway");
  const classLabel = grade ? `CLASS ${ROMAN[grade] ?? grade}` : "CLASSES IX–XII";
  const tagline = kind === "geography"
    ? "Explore places, people & patterns"
    : kind === "economics"
      ? "Understand choices, markets & money"
      : "Build knowledge. Think beyond.";

  const palette = kind === "geography"
    ? { base: "#0B3F4A", mid: "#126B68", accent: "#8DD1B2", light: "#D4F0DE" }
    : kind === "economics"
      ? { base: "#122D42", mid: "#145C55", accent: "#E8BC68", light: "#F8E7B7" }
      : { base: "#263B50", mid: "#476C70", accent: "#D9C28A", light: "#F5EEDC" };

  return (
    <div className={cn("relative isolate h-full w-full overflow-hidden bg-forest-900", className)}>
      {thumbnailUrl?.startsWith("https://") ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={thumbnailUrl} alt="" className="absolute inset-0 h-full w-full object-cover" loading="lazy" />
      ) : (
        <svg viewBox="0 0 800 340" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" aria-hidden="true">
          <defs>
            <linearGradient id={`${id}-backdrop`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor={palette.base} />
              <stop offset="1" stopColor={palette.mid} />
            </linearGradient>
            <linearGradient id={`${id}-orb`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor={palette.light} />
              <stop offset="1" stopColor={palette.accent} />
            </linearGradient>
            <pattern id={`${id}-dots`} width="24" height="24" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r="1.1" fill="#fff" opacity=".18" />
            </pattern>
            <clipPath id={`${id}-globe-clip`}><circle cx="606" cy="174" r="132" /></clipPath>
          </defs>
          <rect width="800" height="340" fill={`url(#${id}-backdrop)`} />
          <rect width="800" height="340" fill={`url(#${id}-dots)`} opacity=".62" />
          <circle cx="730" cy="12" r="220" fill="#fff" opacity=".035" />
          <circle cx="400" cy="360" r="300" fill="#041E27" opacity=".13" />
          <path d="M0 286C150 246 226 326 374 282s274-62 426-4v62H0Z" fill="#071F2B" opacity=".2" />
          {kind === "geography" ? (
            <>
              <g fill="none" stroke={palette.light} opacity=".22" strokeWidth="1.5">
                <path d="M430 174c0-92 78-166 174-166s174 74 174 166-78 166-174 166-174-74-174-166Z" />
                <path d="M455 174c0-78 67-141 149-141s149 63 149 141-67 141-149 141-149-63-149-141Z" />
                <path d="M480 174c0-63 56-114 124-114s124 51 124 114-56 114-124 114-124-51-124-114Z" />
              </g>
              <circle cx="606" cy="174" r="132" fill={`url(#${id}-orb)`} opacity=".96" />
              <g clipPath={`url(#${id}-globe-clip)`} fill="#17645B" opacity=".95">
                <path d="M490 101l23-19 30 4 17 18-10 21-21 5-7 22-20 7-16-19-19-4-5-20Z" />
                <path d="M568 67l28-11 35 9 22 24-11 18-28-3-13 20-26-9-9-24Z" />
                <path d="M612 139l31-17 38 11 19 27-18 18-25-5-12 24-26-12-16-22Z" />
                <path d="M540 176l28-10 26 15 3 32-17 35-22-14-12-30-18-7Z" />
                <path d="M672 227l23-10 28 13 7 25-24 13-23-11Z" />
              </g>
              <g fill="none" stroke="#fff" strokeWidth="2" opacity=".5" clipPath={`url(#${id}-globe-clip)`}>
                <ellipse cx="606" cy="174" rx="57" ry="132" />
                <ellipse cx="606" cy="174" rx="111" ry="132" />
                <path d="M474 174h264M488 119c73 28 163 28 236 0M488 229c73-28 163-28 236 0" />
              </g>
              <path d="M701 68l8 16 17 8-17 8-8 17-8-17-17-8 17-8Z" fill={palette.light} opacity=".9" />
              <circle cx="470" cy="250" r="7" fill={palette.accent} />
              <circle cx="470" cy="250" r="17" fill="none" stroke={palette.accent} opacity=".55" />
            </>
          ) : kind === "economics" ? (
            <>
              <g opacity=".18" fill="none" stroke="#fff" strokeWidth="1.5">
                <path d="M435 275h310M435 225h310M435 175h310M435 125h310" />
                <path d="M460 70v220M520 70v220M580 70v220M640 70v220M700 70v220" />
              </g>
              <g>
                <rect x="470" y="208" width="42" height="72" rx="8" fill={palette.light} opacity=".7" />
                <rect x="530" y="168" width="42" height="112" rx="8" fill={palette.accent} opacity=".8" />
                <rect x="590" y="126" width="42" height="154" rx="8" fill={palette.light} opacity=".86" />
                <rect x="650" y="84" width="42" height="196" rx="8" fill={palette.accent} />
              </g>
              <path d="M460 183l75-47 63 14 96-81" fill="none" stroke="#FFF4D7" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M674 68l20-2-5 20" fill="none" stroke="#FFF4D7" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
              <g transform="translate(530 78)">
                <circle cx="0" cy="0" r="31" fill={palette.accent} />
                <circle cx="0" cy="0" r="23" fill="none" stroke="#6A4D20" strokeWidth="2" opacity=".55" />
                <path d="M7-14C-15-20-17-2-2 0s16 18-7 15m8-34v39" fill="none" stroke="#674B20" strokeWidth="4" strokeLinecap="round" />
              </g>
              <circle cx="710" cy="260" r="17" fill={palette.light} opacity=".85" />
              <circle cx="710" cy="260" r="7" fill={palette.mid} />
            </>
          ) : (
            <>
              <path d="M470 254l73-96 48 52 66-112 100 156v86H470Z" fill={palette.accent} opacity=".75" />
              <path d="M498 260l63-60 40 31 70-83 89 112v42H498Z" fill={palette.light} opacity=".72" />
              <circle cx="650" cy="90" r="34" fill={palette.accent} opacity=".9" />
              <path d="M490 284h290" stroke="#fff" strokeWidth="3" opacity=".5" />
            </>
          )}
          {kind === "geography" && artMode === "terrain" && (
            <g>
              <path d="M452 282l74-103 47 53 78-116 94 166H452Z" fill="#C9E3D5" opacity=".8" />
              <path d="M526 179l25 25 22-10 16 38 32-42 30-36 31 53 28-8 23 83H452Z" fill="#4F9A87" opacity=".88" />
              <path d="M460 294c70-28 123-20 185-2s91 10 132-7M470 312c65-19 121-13 177 1s87 8 132-5" fill="none" stroke="#F0F8E9" strokeWidth="3" opacity=".7" />
              <circle cx="658" cy="77" r="22" fill="#F4D891" opacity=".9" />
            </g>
          )}
          {kind === "geography" && artMode === "settlement" && (
            <g fill="none" stroke="#DDF2E4" strokeWidth="3" opacity=".78">
              <path d="M475 255l70-70 67 30 75-90 52 44M492 112l61 73 68-65 66 5 52-43M514 292l31-107 67 30 75 90" />
              <g fill="#E8F5E8" stroke="none"><circle cx="475" cy="255" r="7"/><circle cx="545" cy="185" r="7"/><circle cx="612" cy="215" r="7"/><circle cx="687" cy="125" r="7"/><circle cx="739" cy="169" r="7"/><circle cx="492" cy="112" r="7"/><circle cx="697" cy="125" r="7"/></g>
            </g>
          )}
          {kind === "geography" && artMode === "regional" && (
            <g>
              <path d="M598 58l31 11 17 25 28 10 8 25-17 18 9 29-20 25 10 22-25 24-7 43-22 16-10-34-29-12-9-26-29-13 10-28-14-27 21-18 3-33 21-16Z" fill="#D8EDB8" stroke="#F5F5D8" strokeWidth="4" opacity=".92" />
              <path d="M604 91l38 23M590 143l73 18M582 194l61 17M602 238l34 15" stroke="#478477" strokeWidth="3" opacity=".7" />
              <circle cx="647" cy="145" r="12" fill="#F2C46F" stroke="#fff" strokeWidth="4" />
            </g>
          )}
          {kind === "economics" && artMode === "village" && (
            <g>
              <path d="M455 267l92-44 80 26 75-45 73 47v58H455Z" fill="#86BA70" opacity=".78" />
              <path d="M480 228l45-42 46 42v54h-91Z" fill="#F1D59A" /><path d="M520 228l46-42 46 42v54h-92Z" fill="#E8B96E" />
              <path d="M477 228l48-47 48 47M518 228l48-47 48 47" fill="none" stroke="#754F34" strokeWidth="8" strokeLinejoin="round" />
              <path d="M560 278v-31h25v31M494 248h17v18h-17" fill="none" stroke="#754F34" strokeWidth="4" />
              <path d="M650 275c18-52 45-72 78-85M675 278c10-48 28-67 53-82" fill="none" stroke="#D5EDAF" strokeWidth="5" strokeLinecap="round" />
            </g>
          )}
          {kind === "economics" && artMode === "statistics" && (
            <g>
              <path d="M462 280V90M462 280h290" stroke="#F4EED7" strokeWidth="4" opacity=".85" />
              <g stroke="#fff" strokeWidth="2">
                <circle cx="500" cy="238" r="9" fill="#D4F0DE"/><circle cx="540" cy="204" r="9" fill="#E8BC68"/>
                <circle cx="563" cy="230" r="9" fill="#D4F0DE"/><circle cx="590" cy="162" r="9" fill="#E8BC68"/>
                <circle cx="620" cy="186" r="9" fill="#D4F0DE"/><circle cx="655" cy="119" r="9" fill="#E8BC68"/>
                <circle cx="695" cy="144" r="9" fill="#D4F0DE"/><circle cx="720" cy="91" r="9" fill="#E8BC68"/>
              </g>
              <path d="M493 246l43-39 28 18 29-61 32 22 35-67 34 26 32-52" fill="none" stroke="#FFF4D7" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
            </g>
          )}
          {kind === "economics" && artMode === "micro" && (
            <g fill="none" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round">
              <path d="M470 100l230 176" stroke="#E8BC68" /><path d="M470 276l230-176" stroke="#D4F0DE" />
              <path d="M470 278h250M480 286V78" stroke="#fff" strokeWidth="3" opacity=".75" />
              <circle cx="585" cy="188" r="11" fill="#fff" stroke="none" />
              <path d="M585 188v91" stroke="#fff" strokeWidth="2" strokeDasharray="5 7" opacity=".7" />
            </g>
          )}
          {kind === "economics" && artMode === "macro" && (
            <g>
              <circle cx="610" cy="175" r="106" fill="none" stroke="#F4EED7" strokeWidth="10" strokeDasharray="118 28" opacity=".82" />
              <path d="M710 117l17 4-6 18M510 233l-17-4 6-18" fill="none" stroke="#F4EED7" strokeWidth="7" strokeLinecap="round" />
              <g fill="#E8BC68"><circle cx="610" cy="69" r="20"/><circle cx="716" cy="175" r="20"/><circle cx="610" cy="281" r="20"/><circle cx="504" cy="175" r="20"/></g>
              <g fill="#174D49"><rect x="602" y="58" width="16" height="22" rx="3"/><rect x="708" y="164" width="16" height="22" rx="3"/><rect x="602" y="270" width="16" height="22" rx="3"/><rect x="496" y="164" width="16" height="22" rx="3"/></g>
            </g>
          )}
          {kind === "economics" && artMode === "development" && (
            <g>
              <path d="M470 282h280" stroke="#fff" strokeWidth="3" opacity=".6" />
              <g fill="#D4F0DE"><rect x="488" y="205" width="42" height="77" rx="5"/><rect x="542" y="166" width="42" height="116" rx="5"/><rect x="596" y="128" width="42" height="154" rx="5"/><rect x="650" y="86" width="42" height="196" rx="5"/></g>
              <path d="M485 185l76-45 66 15 89-86" fill="none" stroke="#E8BC68" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M696 69l22-2-5 21" fill="none" stroke="#E8BC68" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
            </g>
          )}
        </svg>
      )}
      <div className="absolute inset-0 bg-gradient-to-r from-[#061F2B]/95 via-[#0B3440]/65 to-transparent" />
      <div className="absolute inset-0 flex flex-col justify-between p-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full border border-white/25 bg-white/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-white backdrop-blur-sm">{subjectLabel}</span>
          <span className="rounded-full bg-white/90 px-3 py-1 text-[10px] font-extrabold tracking-[0.12em] text-forest-900">{classLabel}</span>
        </div>
        <div className="max-w-[72%]">
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/65">EACHARYA • LEARNING SERIES</p>
          <p className="mt-1 text-sm font-semibold leading-snug text-white sm:text-base">{tagline}</p>
        </div>
      </div>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r from-transparent via-white/55 to-transparent" />
    </div>
  );
}
