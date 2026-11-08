import { BookOpenCheck, ClipboardCheck, FolderOpen, MessagesSquare } from "lucide-react";

const FEATURES = [
  { icon: BookOpenCheck, title: "NCERT Aligned", note: "Complete syllabus for Classes 9–12" },
  { icon: FolderOpen, title: "Rich Learning Resources", note: "Videos, notes, maps and worksheets" },
  { icon: ClipboardCheck, title: "Practice & Assessments", note: "Chapter-wise tests and detailed feedback" },
  { icon: MessagesSquare, title: "Learning Community", note: "Discuss, ask doubts and learn together" },
] as const;

export function FeatureStrip() {
  return (
    <section aria-label="Platform highlights" className="container-page relative -mt-8 pb-4 sm:-mt-10 sm:pb-8">
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {FEATURES.map(({ icon: Icon, title, note }) => (
          <li key={title} className="flex items-start gap-4 rounded-card border border-sage-200 bg-white/95 p-4 shadow-xs backdrop-blur">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
              <Icon className="h-4.5 w-4.5" aria-hidden />
            </span>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-forest-950">{title}</p>
              <p className="mt-0.5 text-xs leading-snug text-forest-600">{note}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}