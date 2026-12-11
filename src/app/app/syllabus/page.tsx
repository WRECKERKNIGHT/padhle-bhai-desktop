"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, CheckCircle2, Circle, ExternalLink, FileText, Play } from "lucide-react";
import { PageLoader } from "@/components/ui/page-loader";
import { Pet } from "@/components/pet/pet";
import { subjectTone, toneStyles } from "@/lib/accents";
import { useStore } from "@/lib/store";
import { useMounted } from "@/lib/use-mounted";
import {
  chapterForTopic,
  chaptersFor,
  examLabel,
  questionCountForChapter,
  syllabusForExam,
  syllabusKey,
  syllabusStats,
  syllabusSubjects,
} from "@/lib/syllabus";
import { cn } from "@/lib/utils";
import type { SyllabusStatus } from "@/lib/types";

const statuses: { id: SyllabusStatus; label: string; short: string }[] = [
  { id: "not_started", label: "Not started", short: "—" },
  { id: "learning", label: "Learning", short: "L" },
  { id: "revised", label: "Revised", short: "R" },
  { id: "confident", label: "Confident", short: "C" },
];

const statusMeta: Record<SyllabusStatus, { label: string; chip: string; strip: string }> = {
  not_started: { label: "Not started", chip: "border-paper/15 bg-paper/5 text-paper/45", strip: "bg-paper/10" },
  learning: { label: "Learning", chip: "border-sky/40 bg-sky/15 text-sky", strip: "bg-sky" },
  revised: { label: "Revised", chip: "border-butter/50 bg-butter/15 text-butter", strip: "bg-butter" },
  confident: { label: "Confident", chip: "border-lime/40 bg-lime/15 text-lime", strip: "bg-lime" },
};

const nextStatus = (status: SyllabusStatus | undefined): SyllabusStatus => {
  if (status === "learning") return "revised";
  if (status === "revised") return "confident";
  if (status === "confident") return "not_started";
  return "learning";
};

export default function SyllabusPage() {
  const mounted = useMounted();
  const profile = useStore((state) => state.profile);
  const syllabus = useStore((state) => state.syllabus);
  const setSyllabusStatus = useStore((state) => state.setSyllabusStatus);
  const notes = useStore((state) => state.notes);
  const lectures = useStore((state) => state.lectures);

  const exam = profile?.exam ?? "jee-main";
  const [subject, setSubject] = useState("");
  const subjects = useMemo(() => {
    const all = syllabusSubjects(exam);
    if (exam !== "cbse-12" || !profile?.cbseStream) return all;
    if (profile.cbseStream === "PCMB") return all.filter((item) => ["Physics", "Chemistry", "Mathematics", "Biology"].includes(item));
    const allowed = profile.cbseStream === "PCM" ? ["Physics", "Chemistry", "Mathematics"] : ["Physics", "Chemistry", "Biology"];
    return all.filter((item) => allowed.includes(item));
  }, [exam, profile]);
  const activeSubject = subjects.includes(subject) ? subject : subjects[0] ?? "Physics";
  const chapters = useMemo(() => chaptersFor(exam, activeSubject), [activeSubject, exam]);
  const stats = syllabusStats(exam, syllabus);
  const examChapters = syllabusForExam(exam);
  const subjectProgress = useMemo(
    () =>
      subjects.map((item) => {
        const list = chaptersFor(exam, item);
        const done = list.filter((chapter) => {
          const status = syllabus[syllabusKey(exam, chapter.subject, chapter.name)];
          return status === "revised" || status === "confident";
        }).length;
        return { subject: item, done, total: list.length, percent: list.length ? Math.round((done / list.length) * 100) : 0 };
      }),
    [exam, subjects, syllabus],
  );

  if (!mounted) return <PageLoader label="Syllabus tracker khul raha hai" />;

  return (
    <div className="relative mx-auto max-w-5xl">
      <div className="pointer-events-none absolute -right-10 -top-12 h-48 w-48 rounded-full bg-lime/10 blur-3xl" aria-hidden />
      <div className="pointer-events-none absolute -left-16 top-40 h-40 w-40 rounded-full bg-butter/10 blur-3xl" aria-hidden />
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mono-label text-lime">Syllabus tracker</p>
          <h1 className="display mt-2 text-4xl sm:text-5xl">Poora syllabus. Ek screen.</h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-paper/50">
            Mark a chapter once. Practice, lectures, notes and the planner all read the same status. No
            duplicate trackers.
          </p>
        </div>
        <div className="flex items-center gap-2 self-start">
          <span className="grid h-11 w-11 place-items-center rounded-2xl border border-lime/25 bg-lime/10">
            <Pet
              mood={stats.percent >= 70 ? "proud" : stats.percent > 0 ? "focus" : "idle"}
              color={profile?.petColor ?? "lime"}
              kind={profile?.petKind ?? "blob"}
              name={profile?.petName ?? "Bhai"}
              size={42}
              float={false}
            />
          </span>
          <span className="inline-flex h-10 items-center rounded-full border border-line bg-ink-2 px-4 text-xs text-paper/60">
            {examLabel(exam)}
          </span>
        </div>
      </div>

      <section className="mt-6 rounded-[1.5rem] border border-line bg-ink-2 p-4 sm:p-5">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="mono-label text-paper/30">{examLabel(exam)}</p>
            <p className="display mt-1 text-3xl">
              {stats.done}
              <span className="text-paper/25">/{stats.total}</span>
            </p>
          </div>
          <span className="text-sm font-semibold text-lime">{stats.percent}%</span>
        </div>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-paper/10">
          <div className="h-full rounded-full bg-lime transition-all" style={{ width: `${stats.percent}%` }} />
        </div>
        <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {subjectProgress.map((item) => {
            const tone = subjectTone(item.subject);
            const t = toneStyles[tone];
            const activeItem = activeSubject === item.subject;
            return (
              <button
                key={item.subject}
                type="button"
                onClick={() => setSubject(item.subject)}
                aria-pressed={activeItem}
                className={cn(
                  "rounded-2xl border-2 border-ink p-3 text-left text-ink shadow-[3px_3px_0_0_#0B0B0C] transition hover:-translate-y-0.5",
                  t.bg,
                  activeItem && "ring-2 ring-ink ring-offset-2 ring-offset-ink-2",
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="flex min-w-0 items-center gap-1.5 text-[11px] font-bold text-ink">
                    <span className="grid h-4 w-4 shrink-0 place-items-center rounded-full border border-ink/25 bg-paper/50 text-[9px]">
                      {item.percent >= 100 ? "✓" : ""}
                    </span>
                    <span className="truncate">{item.subject}</span>
                  </span>
                  <span className="font-mono text-[10px] font-bold text-ink/60">
                    {item.done}/{item.total}
                  </span>
                </div>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full border border-ink/15 bg-paper/40">
                  <div className="h-full rounded-full bg-ink transition-all" style={{ width: `${item.percent}%` }} />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      <div className="mt-5 grid gap-2">
        {chapters.map((chapter) => {
          const key = syllabusKey(exam, chapter.subject, chapter.name);
          const status = syllabus[key];
          const meta = statusMeta[status ?? "not_started"];
          const after = statuses.find((item) => item.id === nextStatus(status))?.label ?? "Learning";
          const count = questionCountForChapter(exam, activeSubject, chapter.name);
          const noteCount = notes.filter(
            (note) => note.subject === chapter.subject && chapterForTopic(note.chapter) === chapter.name,
          ).length;
          const lectureCount = lectures.filter(
            (lecture) => lecture.subject === chapter.subject && lecture.chapter === chapter.name,
          ).length;

          return (
            <section key={key} className="ink-card relative overflow-hidden p-0">
              <span className={cn("absolute inset-y-0 left-0 w-1", meta.strip)} />
              <div className="flex flex-col gap-3 p-4 pl-5 sm:flex-row sm:items-center">
                <button
                  type="button"
                  onClick={() => setSyllabusStatus(key, nextStatus(status))}
                  aria-label={`${chapter.name}: ${meta.label}. Tap to mark ${after}.`}
                  className={cn(
                    "flex min-w-0 flex-1 items-center gap-3 text-left",
                    status === "confident" ? "text-paper/45" : "text-paper",
                  )}
                >
                  {status === "confident" ? (
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-lime" />
                  ) : status === "revised" ? (
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-lime/60" />
                  ) : status === "learning" ? (
                    <Circle className="h-5 w-5 shrink-0 fill-sky/20 text-sky" />
                  ) : (
                    <Circle className="h-5 w-5 shrink-0 text-paper/20" />
                  )}
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-medium">{chapter.name}</span>
                    <span className="mt-1 flex flex-wrap items-center gap-1.5">
                      <span className={cn("rounded-full border px-1.5 py-0.5 text-[9px] font-semibold", meta.chip)}>
                        {meta.label}
                      </span>
                      <span className="text-[10px] text-paper/30">
                        {count} questions · {noteCount} notes · {lectureCount} lectures
                      </span>
                    </span>
                  </span>
                </button>

                <div className="flex items-center gap-2 pl-8 sm:pl-0">
                  <Link
                  href={`/app/practice?subject=${encodeURIComponent(chapter.subject)}&chapter=${encodeURIComponent(chapter.name)}`}
                  className="grid h-8 w-8 place-items-center rounded-full border border-line text-paper/40 transition hover:border-lime hover:text-lime"
                  aria-label={`Practice ${chapter.name}`}
                >
                  <Play className="h-3.5 w-3.5" />
                </Link>
                <Link
                  href={`/app/lectures?subject=${encodeURIComponent(chapter.subject)}&q=${encodeURIComponent(chapter.name)}`}
                  className="grid h-8 w-8 place-items-center rounded-full border border-line text-paper/40 transition hover:border-lime hover:text-lime"
                  aria-label={`Lectures for ${chapter.name}`}
                >
                  <BookOpen className="h-3.5 w-3.5" />
                </Link>
                <Link
                  href={`/app/notes?subject=${encodeURIComponent(chapter.subject)}&chapter=${encodeURIComponent(chapter.name)}`}
                  className="grid h-8 w-8 place-items-center rounded-full border border-line text-paper/40 transition hover:border-lime hover:text-lime"
                  aria-label={`Notes for ${chapter.name}`}
                >
                  <FileText className="h-3.5 w-3.5" />
                </Link>
                <Link
                  href={`/app/resources?exam=${encodeURIComponent(exam)}&subject=${encodeURIComponent(chapter.subject)}&chapter=${encodeURIComponent(chapter.name)}`}
                  className="grid h-8 w-8 place-items-center rounded-full border border-line text-paper/40 transition hover:border-lime hover:text-lime"
                  aria-label={`Resources for ${chapter.name}`}
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </section>
          );
        })}
      </div>

      <div className="mt-6 flex flex-col items-start justify-between gap-3 rounded-[1.5rem] border border-line bg-ink-2 p-5 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-semibold">Status feeds the planner and the pet.</p>
          <p className="mt-1 text-xs text-paper/40">
            {examChapters.length} chapters mapped for {examLabel(exam)}. Tapping a circle cycles learning → revised → confident.
          </p>
        </div>
        <Link href="/app/planner" className="inline-flex items-center gap-1.5 text-xs font-semibold text-lime">
          Open planner <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );
}
