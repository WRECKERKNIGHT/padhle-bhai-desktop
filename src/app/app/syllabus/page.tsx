"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, CheckCircle2, Circle, ExternalLink, FileText, Play } from "lucide-react";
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
import { exams } from "@/lib/content";
import { cn } from "@/lib/utils";
import type { SyllabusStatus } from "@/lib/types";

const statuses: { id: SyllabusStatus; label: string; short: string }[] = [
  { id: "not_started", label: "Not started", short: "—" },
  { id: "learning", label: "Learning", short: "L" },
  { id: "revised", label: "Revised", short: "R" },
  { id: "confident", label: "Confident", short: "C" },
];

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

  const [exam, setExam] = useState(profile?.exam ?? "jee-main");
  const [subject, setSubject] = useState<string>(() => syllabusSubjects(profile?.exam ?? "jee-main")[0] ?? "Physics");

  const chapters = useMemo(() => chaptersFor(exam, subject), [exam, subject]);
  const subjects = useMemo(() => {
    const all = syllabusSubjects(exam);
    if (exam !== "cbse-12" || !profile?.cbseStream) return all;
    if (profile.cbseStream === "PCMB") return all.filter((item) => ["Physics", "Chemistry", "Mathematics", "Biology"].includes(item));
    const allowed = profile.cbseStream === "PCM" ? ["Physics", "Chemistry", "Mathematics"] : ["Physics", "Chemistry", "Biology"];
    return all.filter((item) => allowed.includes(item));
  }, [exam, profile]);
  const stats = syllabusStats(exam, syllabus);
  const examChapters = syllabusForExam(exam);

  if (!mounted) return <div className="mx-auto h-96 max-w-5xl animate-pulse rounded-3xl bg-paper/5" />;

  return (
    <div className="mx-auto max-w-5xl">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mono-label text-lime">Syllabus tracker</p>
          <h1 className="display mt-2 text-4xl sm:text-5xl">Poora syllabus. Ek screen.</h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-paper/50">
            Mark a chapter once. Practice, lectures, notes and the planner all read the same status. No
            duplicate trackers.
          </p>
        </div>
        <select
          value={exam}
          onChange={(event) => {
            setExam(event.target.value);
            setSubject(syllabusSubjects(event.target.value)[0] ?? "Physics");
          }}
          className="h-10 rounded-full border border-line bg-ink-2 px-4 text-xs text-paper outline-none focus:border-lime"
        >
          {exams.map((item) => (
            <option key={item.slug} value={item.slug} className="bg-ink">
              {item.name}
            </option>
          ))}
        </select>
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
        <div className="mt-4 flex flex-wrap gap-2">
          {subjects.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setSubject(item)}
              className={cn(
                "rounded-full border px-3 py-1.5 text-xs transition",
                subject === item ? "border-lime bg-lime text-ink" : "border-line text-paper/50",
              )}
            >
              {item}
            </button>
          ))}
        </div>
      </section>

      <div className="mt-5 grid gap-2">
        {chapters.map((chapter) => {
          const key = syllabusKey(exam, chapter.subject, chapter.name);
          const status = syllabus[key];
          const count = questionCountForChapter(exam, subject, chapter.name);
          const noteCount = notes.filter(
            (note) => note.subject === chapter.subject && chapterForTopic(note.chapter) === chapter.name,
          ).length;
          const lectureCount = lectures.filter(
            (lecture) => lecture.subject === chapter.subject && lecture.chapter === chapter.name,
          ).length;

          return (
            <section key={key} className="ink-card flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
              <button
                type="button"
                onClick={() => setSyllabusStatus(key, nextStatus(status))}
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
                  <Circle className="h-5 w-5 shrink-0 fill-lime/20 text-lime" />
                ) : (
                  <Circle className="h-5 w-5 shrink-0 text-paper/20" />
                )}
                <span className="min-w-0">
                  <span className="block truncate text-sm font-medium">{chapter.name}</span>
                  <span className="block text-[10px] text-paper/30">
                    {count} questions · {noteCount} notes · {lectureCount} lectures
                  </span>
                </span>
              </button>

              <div className="flex items-center gap-2 pl-8 sm:pl-0">
                <span className="hidden text-[10px] uppercase tracking-wider text-paper/25 sm:block">
                  {statuses.find((item) => item.id === (status ?? "not_started"))?.label}
                </span>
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
