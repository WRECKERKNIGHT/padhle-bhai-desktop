"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpenCheck,
  Check,
  ChevronRight,
  GraduationCap,
  LibraryBig,
  Search,
} from "lucide-react";
import { ChapterVisual } from "@/components/study/chapter-visual";
import { MaterialBook, type MaterialKind } from "@/components/study/material-book";
import { questionsForExam } from "@/lib/question-bank";
import { materialForChapter } from "@/lib/study-content";
import { chapterForTopic } from "@/lib/syllabus";
import { loadChapterBook, type ChapterBook } from "@/lib/study-book";
import {
  boards,
  chaptersForSource,
  classLabel,
  examSources,
  patternForSource,
  sourceById,
  studyClassLevels,
  studyStatusKey,
  subjectMeta,
  subjectsForSource,
  totalChaptersForSource,
  type BoardAccent,
  type StudyClass,
} from "@/lib/study-library";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

const accentText: Record<BoardAccent, string> = {
  lime: "text-lime",
  tangerine: "text-tangerine",
  butter: "text-butter",
  ocean: "text-[#86c7d8]",
};

const accentBg: Record<BoardAccent, string> = {
  lime: "bg-lime",
  tangerine: "bg-tangerine",
  butter: "bg-butter",
  ocean: "bg-[#86c7d8]",
};

const accentBorder: Record<BoardAccent, string> = {
  lime: "border-lime/25",
  tangerine: "border-tangerine/25",
  butter: "border-butter/25",
  ocean: "border-[#86c7d8]/25",
};

const accentSoft: Record<BoardAccent, string> = {
  lime: "bg-lime/35",
  tangerine: "bg-tangerine/25",
  butter: "bg-butter/45",
  ocean: "bg-[#86c7d8]/30",
};

function isStudyClass(value: number): value is StudyClass {
  return studyClassLevels.includes(value as StudyClass);
}

function parseClass(value: string | null | undefined): StudyClass | null {
  if (!value) return null;
  const parsed = Number(value);
  return isStudyClass(parsed) ? parsed : null;
}

export function StudyLibrary() {
  const params = useSearchParams();
  const reduce = useReducedMotion();
  const profile = useStore((state) => state.profile);
  const syllabus = useStore((state) => state.syllabus);
  const updateProfile = useStore((state) => state.updateProfile);
  const setSyllabusStatus = useStore((state) => state.setSyllabusStatus);

  const requestedExam = params.get("exam");
  const initialSourceId =
    params.get("source") ??
    (requestedExam ? `exam-${requestedExam}` : null) ??
    profile?.studySource ??
    profile?.board;
  const initialBoard = sourceById(initialSourceId);
  const initialClass =
    initialBoard.kind === "exam"
      ? 12
      : parseClass(params.get("class")) ?? parseClass(profile?.studyClass) ?? 10;
  const requestedSubject = params.get("subject");
  const initialSubject =
    requestedSubject && subjectsForSource(initialBoard.id, initialClass).includes(requestedSubject)
      ? requestedSubject
      : null;
  const initialChapter =
    initialSubject && params.get("chapter") &&
    chaptersForSource(initialBoard.id, initialClass, initialSubject).some((chapter) => chapter.name === params.get("chapter"))
      ? params.get("chapter")
      : null;

  const [boardId, setBoardId] = useState(initialBoard.id);
  const [klass, setKlass] = useState<StudyClass>(initialClass);
  const [subject, setSubject] = useState<string | null>(initialSubject);
  const [chapterName, setChapterName] = useState<string | null>(initialChapter);
  const [active, setActive] = useState<MaterialKind>("notes");
  const [query, setQuery] = useState("");
  const [bookState, setBookState] = useState<{ key: string; book: ChapterBook | null }>({ key: "", book: null });

  const board = sourceById(boardId);
  const isExam = board.kind === "exam";
  const subjects = useMemo(() => subjectsForSource(board.id, klass), [board.id, klass]);
  const chapters = useMemo(
    () => (subject ? chaptersForSource(board.id, klass, subject) : []),
    [board.id, klass, subject],
  );
  const selectedChapter = chapterName ? chapters.find((chapter) => chapter.name === chapterName) ?? null : null;
  const bookKey = subject && selectedChapter ? `${subject}::${selectedChapter.name}` : "";
  const book = bookState.key === bookKey ? bookState.book : null;
  const bookLoading = Boolean(bookKey) && bookState.key !== bookKey;
  const meta = subject ? subjectMeta[subject] ?? subjectMeta.Science : null;
  const pattern = useMemo(() => patternForSource(board.id, klass), [board.id, klass]);
  const material = useMemo(
    () =>
      selectedChapter && subject
        ? materialForChapter(board.id, klass, subject, selectedChapter.name, pattern)
        : null,
    [board.id, klass, pattern, selectedChapter, subject],
  );

  useEffect(() => {
    if (!bookKey || !subject || !selectedChapter) return;
    let alive = true;
    loadChapterBook(subject, selectedChapter.name).then((next) => {
      if (!alive) return;
      setBookState({ key: bookKey, book: next });
    });
    return () => {
      alive = false;
    };
  }, [bookKey, selectedChapter, subject]);

  const filteredChapters = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return chapters;
    return chapters.filter((chapter) => chapter.name.toLowerCase().includes(needle));
  }, [chapters, query]);

  const revisedBySubject = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const item of subjects) {
      counts[item] = chaptersForSource(board.id, klass, item).filter((chapter) => {
        const status = syllabus[studyStatusKey(board.id, klass, item, chapter.name)];
        return status === "revised" || status === "confident";
      }).length;
    }
    return counts;
  }, [board.id, klass, subjects, syllabus]);

  const revisedInSubject = subject && selectedChapter
    ? syllabus[studyStatusKey(board.id, klass, subject, selectedChapter.name)]
    : undefined;
  const isRevised = revisedInSubject === "revised" || revisedInSubject === "confident";
  const totalChapterCount = useMemo(
    () => totalChaptersForSource(board.id, klass),
    [board.id, klass],
  );
  const revisedTotal = Object.values(revisedBySubject).reduce((sum, count) => sum + count, 0);

  useEffect(() => {
    if (!profile) return;
    const nextClass = isExam ? "12" : String(klass);
    const sameSource = profile.studySource === board.id || (!isExam && profile.board === board.id);
    if (sameSource && profile.studyClass === nextClass) return;
    updateProfile({
      studySource: board.id,
      studyClass: nextClass,
      ...(isExam ? {} : { board: board.id }),
    });
  }, [board.id, isExam, klass, profile, updateProfile]);

  useEffect(() => {
    const next = new URLSearchParams();
    if (isExam && board.examSlug) {
      next.set("exam", board.examSlug);
      next.set("source", board.id);
    } else {
      next.set("board", board.id);
      next.set("class", String(klass));
    }
    if (subject) next.set("subject", subject);
    if (selectedChapter) next.set("chapter", selectedChapter.name);
    const href = `/app/study?${next.toString()}`;
    if (`${window.location.pathname}${window.location.search}` !== href) {
      window.history.replaceState(null, "", href);
    }
  }, [board.examSlug, board.id, isExam, klass, selectedChapter, subject]);

  function chooseBoard(id: string) {
    const next = sourceById(id);
    setBoardId(id);
    if (next.kind === "exam") setKlass(12);
    setSubject(null);
    setChapterName(null);
    setQuery("");
    setActive("notes");
  }

  function chooseClass(value: StudyClass) {
    setKlass(value);
    setSubject(null);
    setChapterName(null);
    setQuery("");
    setActive("notes");
  }

  function chooseSubject(value: string) {
    setSubject(value);
    setChapterName(null);
    setQuery("");
    setActive("notes");
  }

  function chooseChapter(name: string) {
    setChapterName(name);
    setActive("notes");
  }

  const step = selectedChapter ? 3 : subject ? 2 : 1;
  const subjectRevision = subject ? revisedBySubject[subject] ?? 0 : 0;
  const practiceExam = isExam
    ? board.examSlug ?? "jee-main"
    : board.id === "cbse"
      ? klass >= 12
        ? "cbse-12"
        : klass === 11
          ? "cbse-11"
          : "cbse-10"
      : profile?.exam ?? "jee-main";
  const practiceBank = useMemo(() => {
    if (!subject || !selectedChapter) return [];
    return questionsForExam(practiceExam)
      .filter(
        (question) =>
          question.subject === subject && chapterForTopic(question.topic) === selectedChapter.name,
      )
      .slice(0, 150)
      .map((question) => ({
        question: question.prompt,
        difficulty: question.difficulty,
        answer: question.options[question.answer] ?? "",
        why: question.explanation,
      }));
  }, [practiceExam, selectedChapter, subject]);
  const chapterMaterial =
    material && practiceBank.length
      ? { ...material, bank: practiceBank }
      : material;
  const practiceHref =
    subject && selectedChapter
      ? `/app/practice?exam=${encodeURIComponent(practiceExam)}&subject=${encodeURIComponent(subject)}&chapter=${encodeURIComponent(selectedChapter.name)}`
      : "/app/practice";
  const bookHref =
    subject && selectedChapter
      ? `/study/book?source=${encodeURIComponent(board.id)}&class=${klass}&subject=${encodeURIComponent(subject)}&chapter=${encodeURIComponent(selectedChapter.name)}`
      : "/study/book";

  return (
    <div className="mx-auto max-w-7xl pb-8">
      <Link href="/exams" className="inline-flex items-center gap-1.5 text-[11px] text-paper/40 transition hover:text-lime">
        <ArrowLeft className="h-3.5 w-3.5" /> Exam and board library
      </Link>

      <section className="relative mt-4 overflow-hidden rounded-[1.75rem] border border-line bg-ink-2 p-5 sm:p-7">
        <div className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full bg-lime/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 left-1/3 h-52 w-52 rounded-full bg-tangerine/10 blur-3xl" />
        <div className="relative flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <p className="mono-label text-lime">Study shelf</p>
              <span className="rounded-full border border-line px-2 py-0.5 text-[9px] text-paper/35">
                {boards.length} boards · {examSources.length} exams · English medium
              </span>
            </div>
            <h1 className="display mt-3 max-w-3xl text-4xl text-balance sm:text-5xl">
              Ek paper. Ek chapter. <span className="serif italic text-lime">Poora chapter, dimaag ka naksha.</span>
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-paper/50">
              Pick the board paper or entrance exam you actually sit for. Then open a visual short-note map,
              formula anchors, chapter notes and a difficulty-sorted question bank built around that chapter.
            </p>
          </div>
          <div className="grid grid-cols-3 gap-2 text-center sm:min-w-[330px]">
            {[
              { label: isExam ? "Exam" : "Board", value: board.short, tone: "bg-paper" },
              { label: isExam ? "Scope" : "Class", value: isExam ? "11-12" : String(klass), tone: "bg-lime" },
              { label: "Step", value: `${step}/3`, tone: "bg-tangerine" },
            ].map((item) => (
              <div key={item.label} className={cn("rounded-2xl border-2 border-ink/20 px-3 py-3 text-ink shadow-[3px_3px_0_0_#0B0B0C]", item.tone)}>
                <p className="mono-label text-ink/45">{item.label}</p>
                <p className="display mt-1 truncate text-xl text-ink">{item.value}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mt-4 grid gap-3 rounded-[1.5rem] border border-line bg-ink-2/70 p-3 lg:grid-cols-[1fr_auto] lg:items-center">
        <div className="flex min-w-0 flex-col gap-2 sm:flex-row sm:items-center">
          <label className="flex min-w-0 flex-1 items-center gap-2 rounded-xl border border-line bg-ink px-3 sm:max-w-sm">
            <GraduationCap className="h-4 w-4 shrink-0 text-lime" />
            <span className="sr-only">Choose board or exam</span>
            <select
              value={board.id}
              onChange={(event) => chooseBoard(event.target.value)}
              className="h-11 min-w-0 flex-1 bg-transparent text-xs text-paper outline-none"
            >
              <optgroup label="National boards">
                {boards.filter((item) => item.kind === "national").map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.short} · {item.region}
                  </option>
                ))}
              </optgroup>
              <optgroup label="State boards">
                {boards.filter((item) => item.kind === "state").map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.short} · {item.region}
                  </option>
                ))}
              </optgroup>
              <optgroup label="Entrance exams">
                {examSources.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.short} · {item.region}
                  </option>
                ))}
              </optgroup>
            </select>
          </label>
          {isExam ? (
            <span className="inline-flex min-h-11 items-center rounded-xl border border-lime/25 bg-lime/10 px-3 text-[10px] font-semibold text-lime">
              Class 11-12 scope
            </span>
          ) : (
            <div className="flex gap-1.5">
              {studyClassLevels.map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => chooseClass(value)}
                  aria-pressed={klass === value}
                  className={cn(
                    "min-h-11 flex-1 rounded-xl border px-3 text-xs font-semibold transition sm:flex-none",
                    klass === value
                      ? "border-lime bg-lime text-ink"
                      : "border-line text-paper/45 hover:border-lime/40 hover:text-paper/75",
                  )}
                >
                  {value}
                </button>
              ))}
            </div>
          )}
        </div>
        <a
          href={board.official}
          target="_blank"
          rel="noreferrer"
          className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-line px-3 text-[11px] font-semibold text-paper/45 transition hover:border-lime/40 hover:text-lime"
        >
          Official source <ArrowUpRight className="h-3.5 w-3.5" />
        </a>
      </section>

      <div className={cn("mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border bg-ink px-3 py-2 text-[10px] leading-relaxed", accentBorder[meta?.accent ?? board.accent])}>
        <span className={cn("font-semibold", accentText[board.accent])}>{board.name}</span>
        <span className="text-paper/25">·</span>
        <span className="text-paper/45">{board.paperLine}</span>
        <span className="text-paper/25">·</span>
        <span className="text-paper/30">{board.line}</span>
      </div>

      <nav className="mt-5 flex flex-wrap items-center gap-1.5 text-[11px]" aria-label="Study shelf breadcrumb">
        <button
          type="button"
          onClick={() => {
            setSubject(null);
            setChapterName(null);
          }}
          className={cn("rounded-full px-2.5 py-1.5 transition", subject ? "text-paper/35 hover:text-paper/70" : "bg-paper/10 text-paper/75")}
        >
          Subjects
        </button>
        {subject ? (
          <>
            <ChevronRight className="h-3 w-3 text-paper/20" />
            <button
              type="button"
              onClick={() => setChapterName(null)}
              className={cn("rounded-full px-2.5 py-1.5 transition", selectedChapter ? "text-paper/35 hover:text-paper/70" : "bg-paper/10 text-paper/75")}
            >
              {subject}
            </button>
          </>
        ) : null}
        {selectedChapter ? (
          <>
            <ChevronRight className="h-3 w-3 text-paper/20" />
            <span className="rounded-full bg-lime/10 px-2.5 py-1.5 text-lime">{selectedChapter.name}</span>
          </>
        ) : null}
        <span className="ml-auto text-paper/20">
          {subject
            ? `${chapters.length} chapter${chapters.length === 1 ? "" : "s"} · ${revisedBySubject[subject] ?? 0} revised`
            : `${totalChapterCount} chapters across ${subjects.length} subjects · ${revisedTotal} revised`}
        </span>
      </nav>

      <AnimatePresence mode="wait" initial={false}>
        <motion.section
          key={selectedChapter ? `chapter-${selectedChapter.name}` : subject ?? "subjects"}
          initial={reduce ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduce ? undefined : { opacity: 0, y: -8 }}
          transition={{ duration: 0.24, ease: [0.2, 0.8, 0.2, 1] }}
          className="mt-4"
        >
          {!subject ? (
            <div>
              <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="mono-label text-paper/30">Step 1 · subject shelf</p>
                  <h2 className="display mt-1 text-3xl">What are we opening today?</h2>
                </div>
                <p className="max-w-md text-[11px] leading-relaxed text-paper/35">
                  The chapter spine follows the paper you pick. Board and exam stamps change the pattern map, difficulty
                  mix and revision focus.
                </p>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                {subjects.map((item) => {
                  const itemMeta = subjectMeta[item] ?? subjectMeta.Science;
                  const count = chaptersForSource(board.id, klass, item).length;
                  const revised = revisedBySubject[item] ?? 0;
                  return (
                    <motion.button
                      key={item}
                      type="button"
                      onClick={() => chooseSubject(item)}
                      whileHover={reduce ? undefined : { y: -4 }}
                      whileTap={reduce ? undefined : { scale: 0.985 }}
                      className="group relative overflow-hidden rounded-[1.5rem] border-2 border-ink/20 bg-paper p-4 text-left text-ink shadow-[5px_5px_0_0_#0B0B0C] transition hover:-translate-y-1 hover:shadow-[7px_7px_0_0_#0B0B0C]"
                    >
                      <div className={cn("absolute inset-x-0 top-0 h-2", accentBg[itemMeta.accent])} />
                      <div className={cn("pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full opacity-25 blur-2xl", accentBg[itemMeta.accent])} />
                      <div className="relative flex items-start justify-between gap-3">
                        <span className={cn("grid h-[76px] w-[88px] shrink-0 place-items-center rounded-2xl border-2 border-ink/15", accentSoft[itemMeta.accent])}>
                          <ChapterVisual visual={itemMeta.visual} size={72} className="text-ink/70" />
                        </span>
                        <span className="rounded-full border-2 border-ink/15 bg-ink px-2 py-1 text-[9px] font-semibold text-paper">{count} ch</span>
                      </div>
                      <h3 className="display relative mt-3 text-2xl">{item}</h3>
                      <p className="relative mt-1 text-[11px] leading-relaxed text-ink/55">{itemMeta.line}</p>
                      <div className="relative mt-4 flex items-center justify-between border-t border-ink/10 pt-3 text-[10px]">
                        <span className="text-ink/45">
                          {revised}/{count} revised
                        </span>
                        <span className="inline-flex items-center gap-1.5 font-semibold text-ink/75">
                          <span className={cn("h-2 w-2 rounded-full", accentBg[itemMeta.accent])} />
                          Open shelf <ArrowRight className="h-3 w-3 transition group-hover:translate-x-0.5" />
                        </span>
                      </div>
                      <div className="relative mt-2 h-1.5 overflow-hidden rounded-full bg-ink/10">
                        <div
                          className={cn("h-full rounded-full", accentBg[itemMeta.accent])}
                          style={{ width: `${count ? Math.round((revised / count) * 100) : 0}%` }}
                        />
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            </div>
          ) : null}

          {subject && !selectedChapter ? (
            <div>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <div className="flex items-start gap-3">
                  <span className={cn("grid h-14 w-14 shrink-0 place-items-center rounded-2xl border bg-ink-2", accentBorder[meta?.accent ?? "lime"])}>
                    <ChapterVisual
                      visual={meta?.visual ?? "book"}
                      size={48}
                      className={accentText[meta?.accent ?? "lime"]}
                    />
                  </span>
                  <div>
                    <p className="mono-label text-paper/30">Step 2 · chapter shelf</p>
                    <h2 className="display mt-1 text-3xl">{subject} chapters</h2>
                    <p className="mt-1 text-[11px] text-paper/35">
                      {meta?.line} {subjectRevision} of {chapters.length} marked revised.
                    </p>
                  </div>
                </div>
                <label className="relative block sm:w-64">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-paper/25" />
                  <input
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Search chapter"
                    className="h-10 w-full rounded-full border border-line bg-ink px-9 text-xs text-paper outline-none transition focus:border-lime"
                  />
                </label>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {filteredChapters.map((chapter, index) => {
                  const status = syllabus[studyStatusKey(board.id, klass, subject, chapter.name)];
                  const revised = status === "revised" || status === "confident";
                  return (
                    <motion.button
                      key={chapter.id}
                      type="button"
                      onClick={() => chooseChapter(chapter.name)}
                      whileHover={reduce ? undefined : { y: -3 }}
                      whileTap={reduce ? undefined : { scale: 0.99 }}
                      className="group ink-card relative flex items-start gap-3 overflow-hidden p-3.5 text-left transition hover:border-lime/35 hover:bg-ink-3/50"
                    >
                      <span className={cn("pointer-events-none absolute -right-8 -top-8 h-20 w-20 rounded-full opacity-20 blur-2xl", accentBg[meta?.accent ?? "lime"])} />
                      <span className={cn("relative mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl border-2 border-ink/20 text-[10px] font-bold text-ink", accentBg[meta?.accent ?? "lime"])}>
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span className="relative min-w-0 flex-1">
                        <span className="flex items-start justify-between gap-2">
                          <span className="display block text-lg leading-tight text-paper/85">{chapter.name}</span>
                          {revised ? <Check className="mt-0.5 h-4 w-4 shrink-0 text-lime" /> : null}
                        </span>
                        <span className="mt-1.5 flex items-center gap-2 text-[10px] text-paper/30">
                          <span className="inline-flex items-center gap-1">
                            <LibraryBig className={cn("h-3 w-3", accentText[meta?.accent ?? "lime"])} /> 4 material desks
                          </span>
                          <span>·</span>
                          <span>{isExam ? "Exam syllabus" : classLabel(klass)}</span>
                        </span>
                        <span className="mt-2 flex items-center gap-1 text-[10px] font-semibold text-lime/80 opacity-70 transition group-hover:opacity-100">
                          Open visual chapter <ArrowRight className="h-3 w-3" />
                        </span>
                      </span>
                    </motion.button>
                  );
                })}
              </div>

              {filteredChapters.length === 0 ? (
                <div className="mt-4 rounded-2xl border border-line bg-ink-2 p-6 text-center">
                  <p className="text-sm text-paper/50">Is paper ke liye chapter nahi mila.</p>
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    className="mt-3 rounded-full border border-line px-4 py-2 text-[11px] font-semibold text-paper/50 transition hover:border-lime hover:text-lime"
                  >
                    Clear search
                  </button>
                </div>
              ) : null}
            </div>
          ) : null}

          {subject && selectedChapter && material ? (
            <div>
              <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <div className="min-w-0">
                  <p className="mono-label text-paper/30">
                    Step 3 · {board.short} · {isExam ? "Exam syllabus" : classLabel(klass)} · {subject}
                  </p>
                  <h2 className="display mt-1 text-3xl sm:text-4xl">{selectedChapter.name}</h2>
                  <p className="mt-1 text-[11px] text-paper/35">
                    {isRevised
                      ? "Marked revised. Keep it warm with a quick chapter practice run."
                      : "Full book notes, short revision strip, formula sheet and chapter bank."}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setSyllabusStatus(
                        studyStatusKey(board.id, klass, subject, selectedChapter.name),
                        isRevised ? "learning" : "revised",
                      )
                    }
                    className={cn(
                      "inline-flex min-h-10 items-center gap-2 rounded-full border px-4 text-[11px] font-semibold transition",
                      isRevised
                        ? "border-lime bg-lime text-ink"
                        : "border-line text-paper/55 hover:border-lime hover:text-lime",
                    )}
                  >
                    <Check className="h-3.5 w-3.5" />
                    {isRevised ? "Revised" : "Mark revised"}
                  </button>
                  <Link
                    href={bookHref}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-10 items-center gap-2 rounded-full border border-line px-4 text-[11px] font-semibold text-paper/55 transition hover:border-lime hover:text-lime"
                  >
                    Open in new tab <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                  <Link
                    href={practiceHref}
                    className="inline-flex min-h-10 items-center gap-2 rounded-full border border-lime/40 bg-lime/10 px-4 text-[11px] font-semibold text-lime transition hover:bg-lime hover:text-ink"
                  >
                    Practice chapter <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>

              <div className="grid gap-4 lg:grid-cols-[250px_minmax(0,1fr)]">
                <aside className="hidden lg:block">
                  <div className="sticky top-20 rounded-2xl border border-line bg-ink-2 p-2.5">
                    <div className="flex items-center justify-between px-1.5 pb-2">
                      <p className="mono-label text-paper/30">Chapters</p>
                      <span className="text-[9px] text-paper/25">{chapters.length}</span>
                    </div>
                    <ul className="max-h-[calc(100dvh-12rem)] space-y-0.5 overflow-y-auto pr-1">
                      {chapters.map((chapter) => {
                        const status = syllabus[studyStatusKey(board.id, klass, subject, chapter.name)];
                        const revised = status === "revised" || status === "confident";
                        const activeChapter = chapter.name === selectedChapter.name;
                        return (
                          <li key={chapter.id}>
                            <button
                              type="button"
                              onClick={() => chooseChapter(chapter.name)}
                              className={cn(
                                "flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-left text-[11px] transition",
                                activeChapter
                                  ? "bg-lime font-semibold text-ink"
                                  : "text-paper/45 hover:bg-paper/5 hover:text-paper/75",
                              )}
                            >
                              <span className={cn("h-1.5 w-1.5 shrink-0 rounded-full", revised ? "bg-lime" : activeChapter ? "bg-ink/40" : "bg-paper/15")} />
                              <span className="min-w-0 flex-1 truncate">{chapter.name}</span>
                              {revised ? <Check className={cn("h-3 w-3 shrink-0", activeChapter ? "text-ink/60" : "text-lime")} /> : null}
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                </aside>

                <div className="min-w-0">
                  <div className="mb-3 flex items-center gap-2 lg:hidden">
                    <Link
                      href={
                        isExam
                          ? `/app/study?source=${board.id}&subject=${encodeURIComponent(subject)}`
                          : `/app/study?board=${board.id}&class=${klass}&subject=${encodeURIComponent(subject)}`
                      }
                      className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-line px-3 text-[10px] font-semibold text-paper/50"
                    >
                      <ArrowLeft className="h-3 w-3" /> Chapters
                    </Link>
                    <label className="relative min-w-0 flex-1">
                      <span className="sr-only">Switch chapter</span>
                      <select
                        value={selectedChapter.name}
                        onChange={(event) => chooseChapter(event.target.value)}
                        className="h-10 w-full rounded-full border border-line bg-ink px-3 text-[10px] text-paper outline-none"
                      >
                        {chapters.map((chapter) => (
                          <option key={chapter.id} value={chapter.name}>
                            {chapter.name}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>

                  <MaterialBook
                    board={board}
                    klass={klass}
                    subject={subject}
                    chapter={selectedChapter.name}
                    material={chapterMaterial ?? material}
                    pattern={pattern}
                    book={book}
                    bookLoading={bookLoading}
                    practiceHref={practiceHref}
                    active={active}
                    onChange={setActive}
                  />

                  {(() => {
                    const index = chapters.findIndex((chapter) => chapter.name === selectedChapter.name);
                    const next = chapters[index + 1];
                    if (!next) {
                      return (
                        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-ink-2 px-4 py-3">
                          <p className="text-[11px] text-paper/40">Shelf complete. Revise the hard chapters before a mock.</p>
                          <button
                            type="button"
                            onClick={() => setSubject(null)}
                            className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-lime"
                          >
                            Back to subjects <ArrowRight className="h-3 w-3" />
                          </button>
                        </div>
                      );
                    }
                    return (
                      <button
                        type="button"
                        onClick={() => chooseChapter(next.name)}
                        className="group mt-4 flex w-full items-center justify-between gap-4 rounded-2xl border border-line bg-ink-2 px-4 py-3 text-left transition hover:border-lime/35"
                      >
                        <span>
                          <span className="mono-label block text-paper/25">Next chapter</span>
                          <span className="mt-1 block text-sm font-semibold text-paper/75">{next.name}</span>
                        </span>
                        <ArrowRight className="h-4 w-4 text-lime transition group-hover:translate-x-1" />
                      </button>
                    );
                  })()}
                </div>
              </div>
            </div>
          ) : null}
        </motion.section>
      </AnimatePresence>

      <div className="mt-5 flex flex-wrap items-center gap-2 rounded-2xl border border-line bg-ink-2 px-4 py-3 text-[10px] leading-relaxed text-paper/35">
        <BookOpenCheck className="h-4 w-4 shrink-0 text-lime/60" />
        <span>
          {isExam ? "Exam" : "Board"} patterns are revision maps, not official papers. Check {board.sourceLabel} and
          your current official paper before relying on marks or section counts.
        </span>
      </div>
    </div>
  );
}
