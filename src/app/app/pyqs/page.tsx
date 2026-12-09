"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronDown, ExternalLink, Filter, Play } from "lucide-react";
import { AskPetButton } from "@/components/practice/ask-pet";
import { MathText } from "@/components/ui/math-text";
import { PageLoader } from "@/components/ui/page-loader";
import { exams } from "@/lib/content";
import { pyqQuestionsForExam, publishedQuestions } from "@/lib/question-bank";
import { useStore } from "@/lib/store";
import { useMounted } from "@/lib/use-mounted";
import { cn } from "@/lib/utils";
import type { Difficulty } from "@/lib/types";

const difficulties: (Difficulty | "All")[] = ["All", "easy", "medium", "hard"];

export default function PyqPage() {
  const mounted = useMounted();
  const profile = useStore((state) => state.profile);
  const [exam, setExam] = useState(profile?.exam ?? "All");
  const [subject, setSubject] = useState("All");
  const [year, setYear] = useState("All");
  const [difficulty, setDifficulty] = useState<Difficulty | "All">("All");
  const [visible, setVisible] = useState(20);
  const [open, setOpen] = useState<Record<string, boolean>>({});

  const base = useMemo(
    () =>
      exam === "All"
        ? publishedQuestions.filter((question) => question.source === "pyq-style" || question.pyqYear)
        : pyqQuestionsForExam(exam),
    [exam],
  );
  const subjects = useMemo(() => Array.from(new Set(base.map((question) => question.subject))), [base]);
  const years = useMemo(
    () => Array.from(new Set(base.map((question) => question.pyqYear).filter(Boolean) as number[])).sort((a, b) => b - a),
    [base],
  );
  const filtered = useMemo(
    () =>
      base.filter((question) => {
        if (subject !== "All" && question.subject !== subject) return false;
        if (year !== "All" && question.pyqYear !== Number(year)) return false;
        if (difficulty !== "All" && question.difficulty !== difficulty) return false;
        return true;
      }),
    [base, difficulty, subject, year],
  );

  const practiceHref = useMemo(() => {
    const params = new URLSearchParams({ pyq: "1" });
    if (exam !== "All") params.set("exam", exam);
    if (difficulty !== "All") params.set("difficulty", difficulty);
    return `/app/practice?${params.toString()}`;
  }, [difficulty, exam]);

  if (!mounted) return <PageLoader label="PYQ shelf khul raha hai" />;

  return (
    <div className="mx-auto max-w-5xl">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mono-label text-lime">PYQ Lab</p>
          <h1 className="display mt-2 text-4xl sm:text-5xl">Past-paper pattern. No guesswork.</h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-paper/50">
            Exam-wise PYQ-style sets, difficulty labels and book-style math. Ye official paper copies nahi
            hain — public syllabus aur past-paper patterns se banaye gaye original questions hain.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/app/pyqs/archive"
            className="inline-flex items-center justify-center gap-2 rounded-full border border-line px-4 py-2.5 text-xs font-semibold text-paper/60 transition hover:border-lime hover:text-lime"
          >
            <ExternalLink className="h-3.5 w-3.5" /> Official paper archive
          </Link>
          <Link
            href={practiceHref}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-lime px-4 py-2.5 text-xs font-semibold text-ink"
          >
            <Play className="h-3.5 w-3.5" /> Practice only PYQs
          </Link>
        </div>
      </div>

      <div className="mt-6 grid gap-3 rounded-[1.5rem] border border-line bg-ink-2 p-4 sm:grid-cols-2 lg:grid-cols-4">
        <label className="block">
          <span className="mono-label text-paper/30">Exam</span>
          <select
            value={exam}
            onChange={(event) => {
              setExam(event.target.value);
              setSubject("All");
              setYear("All");
              setVisible(20);
            }}
            className="mt-1.5 h-10 w-full rounded-xl border border-line bg-ink px-3 text-xs text-paper outline-none focus:border-lime"
          >
            <option value="All" className="bg-ink">All exams</option>
            {exams.map((item) => (
              <option key={item.slug} value={item.slug} className="bg-ink">{item.name}</option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="mono-label text-paper/30">Subject</span>
          <select
            value={subject}
            onChange={(event) => {
              setSubject(event.target.value);
              setVisible(20);
            }}
            className="mt-1.5 h-10 w-full rounded-xl border border-line bg-ink px-3 text-xs text-paper outline-none focus:border-lime"
          >
            <option value="All" className="bg-ink">All subjects</option>
            {subjects.map((item) => (
              <option key={item} value={item} className="bg-ink">{item}</option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="mono-label text-paper/30">Pattern year</span>
          <select
            value={year}
            onChange={(event) => {
              setYear(event.target.value);
              setVisible(20);
            }}
            className="mt-1.5 h-10 w-full rounded-xl border border-line bg-ink px-3 text-xs text-paper outline-none focus:border-lime"
          >
            <option value="All" className="bg-ink">All years</option>
            {years.map((item) => (
              <option key={item} value={item} className="bg-ink">{item}</option>
            ))}
          </select>
        </label>
        <div>
          <span className="mono-label text-paper/30">Difficulty</span>
          <div className="mt-1.5 flex gap-1">
            {difficulties.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => {
                  setDifficulty(item);
                  setVisible(20);
                }}
                className={cn(
                  "flex-1 rounded-xl border px-1 py-2 text-[10px] capitalize transition",
                  difficulty === item ? "border-lime bg-lime/10 text-lime" : "border-line text-paper/40",
                )}
              >
                {item}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between text-[11px] text-paper/35">
        <span className="inline-flex items-center gap-1.5">
          <Filter className="h-3.5 w-3.5" /> {filtered.length} questions
        </span>
        <span>{filtered.length ? `Showing ${Math.min(visible, filtered.length)}` : "No match"}</span>
      </div>

      <ul className="mt-3 space-y-2">
        {filtered.slice(0, visible).map((question, index) => {
          const expanded = Boolean(open[question.id]);
          const params = new URLSearchParams({ pyq: "1", subject: question.subject });
          if (exam !== "All") params.set("exam", exam);
          if (difficulty !== "All") params.set("difficulty", difficulty);
          return (
            <li key={question.id} className="paper-card p-4 sm:p-5">
              <div className="flex items-start gap-3">
                <span className="mono-label mt-1 shrink-0 text-ink/35">{String(index + 1).padStart(2, "0")}</span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="rounded-full bg-ink px-2 py-0.5 text-[10px] font-semibold text-lime">
                      {question.subject}
                    </span>
                    <span className="rounded-full border border-ink/15 px-2 py-0.5 text-[10px] text-ink/50">
                      {question.topic}
                    </span>
                    <span className="rounded-full border border-ink/15 px-2 py-0.5 text-[10px] capitalize text-ink/45">
                      {question.difficulty}
                    </span>
                    {question.pyqYear ? (
                      <span className="rounded-full border border-ink/15 px-2 py-0.5 text-[10px] text-ink/45">
                        Pattern {question.pyqYear}
                      </span>
                    ) : null}
                  </div>
                  <MathText className="mt-3 block font-serif text-base leading-relaxed text-ink">
                    {question.prompt}
                  </MathText>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <AskPetButton
                      payload={{
                        prompt: question.prompt,
                        subject: question.subject,
                        topic: question.topic,
                        options: question.options,
                      }}
                      className="inline-flex items-center gap-1.5 rounded-full border border-ink/20 px-3 py-1.5 text-[11px] text-ink/55 transition hover:border-ink hover:text-ink"
                    />
                    <button
                      type="button"
                      onClick={() => setOpen((current) => ({ ...current, [question.id]: !current[question.id] }))}
                      className="inline-flex items-center gap-1.5 rounded-full border border-ink/20 px-3 py-1.5 text-[11px] text-ink/55 transition hover:border-ink hover:text-ink"
                    >
                      <ChevronDown className={cn("h-3.5 w-3.5 transition", expanded && "rotate-180")} />
                      {expanded ? "Hide solution" : "Show solution"}
                    </button>
                    <Link
                      href={`/app/practice?${params.toString()}`}
                      className="inline-flex items-center gap-1.5 rounded-full border border-ink/20 px-3 py-1.5 text-[11px] text-ink/55 transition hover:border-ink hover:text-ink"
                    >
                      Practice this subject <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                  {expanded ? (
                    <div className="mt-3 rounded-xl border border-ink/15 bg-ink/5 p-3">
                      <div className="grid gap-1.5">
                        {question.options.map((option, optionIndex) => (
                          <p
                            key={option}
                            className={cn(
                              "text-xs",
                              optionIndex === question.answer ? "font-semibold text-ink" : "text-ink/55",
                            )}
                          >
                            {String.fromCharCode(65 + optionIndex)}.{" "}
                            <MathText className="font-serif text-[13px] leading-relaxed">{option}</MathText>
                          </p>
                        ))}
                      </div>
                      <MathText className="mt-3 block font-serif text-[13px] leading-relaxed text-ink/65">
                        {question.explanation}
                      </MathText>
                    </div>
                  ) : null}
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      {visible < filtered.length ? (
        <button
          type="button"
          onClick={() => setVisible((current) => current + 20)}
          className="mt-4 w-full rounded-2xl border border-line py-3 text-xs font-semibold text-paper/50 transition hover:border-lime hover:text-lime"
        >
          Load 20 more
        </button>
      ) : null}
    </div>
  );
}
