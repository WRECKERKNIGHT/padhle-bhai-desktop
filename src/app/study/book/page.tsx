import fs from "node:fs/promises";
import path from "node:path";
import Link from "next/link";
import { ArrowLeft, ArrowRight, BookOpenText, Sigma, Sparkles } from "lucide-react";
import { BookNotes } from "@/components/study/material-book";
import { ChapterVisual } from "@/components/study/chapter-visual";
import { ChapterCover } from "@/components/study/chapter-cover";
import { hasTopicVisuals } from "@/components/study/topic-visual";
import { BookPrintButton } from "@/components/study/book-print-button";
import { ReaderThemeToggle } from "@/components/study/reader-theme-toggle";
import { subjectTone, toneStyles, type ToneStyle } from "@/lib/accents";
import { visualForChapter } from "@/lib/study-library";
import { topicEmoji } from "@/lib/topic-emoji";
import { bookSlug, normalizeChapterBook, type ChapterBook } from "@/lib/study-book";
import { cn } from "@/lib/utils";

export const instant = false;

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function param(params: Record<string, string | string[] | undefined>, key: string) {
  const value = params[key];
  return Array.isArray(value) ? value[0] : value;
}

async function readBook(subject: string, chapter: string): Promise<ChapterBook | null> {
  try {
    const file = path.join(process.cwd(), "public", "study-books", `${bookSlug(subject, chapter)}.json`);
    const raw = await fs.readFile(file, "utf8");
    return normalizeChapterBook(JSON.parse(raw));
  } catch {
    return null;
  }
}

function practiceExam(source: string | undefined, klass: string | undefined) {
  if (source === "cbse") {
    const numeric = Number(klass);
    if (numeric >= 12) return "cbse-12";
    if (numeric === 11) return "cbse-11";
    return "cbse-10";
  }
  if (source === "jee-main" || source === "jee-advanced" || source === "neet" || source === "cuet") {
    return source;
  }
  return "jee-main";
}

export async function generateMetadata({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const chapter = param(params, "chapter");
  const subject = param(params, "subject");
  return {
    title: chapter && subject ? `${chapter} - ${subject} | Padhle Mittar` : "Chapter book | Padhle Mittar",
    robots: { index: false, follow: false },
  };
}

function ChapterRail({ book, subject, chapter, st }: { book: ChapterBook; subject: string; chapter: string; st: ToneStyle }) {
  const visual = visualForChapter(chapter);
  const hasFigures = hasTopicVisuals(subject, chapter);
  return (
    <aside className="hidden min-w-0 xl:block print-hide">
      <div className="space-y-3">
        <div className={cn("relative overflow-hidden rounded-2xl border-2 border-ink p-4 text-ink shadow-[5px_5px_0_0_#0B0B0C]", st.bg)}>
          <p className="mono-label text-ink/55">Chapter figure</p>
          <div className="mt-3 flex items-center gap-3">
            <span className="grid h-16 w-16 shrink-0 place-items-center rounded-xl border-2 border-ink/20 bg-paper/55">
              <ChapterVisual visual={visual} size={54} className="text-ink/70" />
            </span>
            <p className="text-[11px] font-semibold leading-relaxed text-ink/70">{book.visualCues[0] ?? "Visual map chapter ke andar hai."}</p>
          </div>
        </div>

        {hasFigures ? (
          <div className="rounded-2xl border-2 border-ink/20 bg-white/70 p-4">
            <div className="flex items-center justify-between gap-2">
              <p className="mono-label text-ink/45">Visual index</p>
              <span className="rounded-full border border-ink/15 bg-lime px-2 py-0.5 text-[8px] font-bold uppercase tracking-[0.1em] text-ink">
                {book.topics.length} figures
              </span>
            </div>
            <ol className="mt-2.5 space-y-1">
              {book.topics.map((topic, index) => (
                <li key={topic.title}>
                  <a
                    href={`#topic-${index + 1}`}
                    className="flex items-center gap-2 rounded-lg px-1.5 py-1 text-[10px] font-semibold leading-snug text-ink/60 transition hover:bg-lime/30 hover:text-ink"
                  >
                    <span className="w-5 shrink-0 text-right font-mono text-[9px] font-bold text-ink/35">{String(index + 1).padStart(2, "0")}</span>
                    <span className="truncate">{topic.title}</span>
                  </a>
                </li>
              ))}
            </ol>
          </div>
        ) : null}

        <div className="rounded-2xl border-2 border-ink/15 bg-paper/70 p-4">
          <p className="mono-label text-ink/45">Formula anchors</p>
          <ul className="mt-2 space-y-1.5">
            {book.formulas.slice(0, 4).map((formula) => (
              <li key={formula.expression} className="serif rounded-lg border border-ink/10 bg-white/60 px-2.5 py-1.5 text-[13px] leading-snug text-ink/75">
                {formula.expression}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </aside>
  );
}

export default async function StudyBookPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const subject = param(params, "subject")?.trim() ?? "";
  const chapter = param(params, "chapter")?.trim() ?? "";
  const source = param(params, "source");
  const klass = param(params, "class");
  const book = subject && chapter ? await readBook(subject, chapter) : null;
  const tone = subjectTone(subject);
  const st = toneStyles[tone];
  const emoji = topicEmoji(chapter || subject, 0);
  const visual = visualForChapter(chapter || subject);
  const practiceHref =
    subject && chapter
      ? `/app/practice?exam=${encodeURIComponent(practiceExam(source, klass))}&subject=${encodeURIComponent(subject)}&chapter=${encodeURIComponent(chapter)}`
      : "/app/practice";

  return (
    <main className="study-reader-page min-h-screen bg-[#efe9dc] text-ink print:bg-white">
      <style>{`
          @media print {
          @page { margin: 14mm; }
          body { background: #fff !important; }
          .print-hide { display: none !important; }
          .study-reader-page { filter: none !important; background: #fff !important; }
          .print-sheet { box-shadow: none !important; border: 0 !important; padding: 0 !important; max-width: none !important; }
          article, section { break-inside: avoid; }
        }
      `}</style>

      <div className="print-hide sticky top-0 z-10 border-b border-ink/10 bg-[#efe9dc]/95 backdrop-blur">
        <div className="mx-auto flex w-full max-w-[1500px] items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Link
            href="/app/study"
            className="inline-flex min-h-10 items-center gap-2 rounded-full border border-ink/15 px-3 text-[11px] font-semibold text-ink/60 transition hover:bg-ink hover:text-paper"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Study shelf
          </Link>
          <div className="flex items-center gap-2">
            <Link
              href={practiceHref}
              className="inline-flex min-h-10 items-center gap-2 rounded-full border border-ink/15 px-3 text-[11px] font-semibold text-ink/60 transition hover:bg-ink hover:text-paper"
            >
              Practice <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <ReaderThemeToggle />
            <BookPrintButton />
          </div>
        </div>
      </div>

      <article className="print-sheet notebook-page notebook-margin relative mx-auto my-6 w-[calc(100%-1.5rem)] max-w-[1500px] overflow-hidden border-2 border-ink/25 shadow-[10px_10px_0_0_rgba(11,11,12,0.12)]">
        <div className={cn("h-2.5 w-full", st.bg)} />
        <div className="pointer-events-none absolute inset-0 notebook-lines opacity-30" aria-hidden />
        <div className="relative px-5 py-6 sm:px-8 sm:py-9 xl:px-10">
          <div className="mb-5">
            <ChapterCover
              subject={subject || "Chapter"}
              chapter={chapter || "Chapter"}
              visual={visual}
              formula={book?.formulas[0]?.expression}
            />
          </div>
          <header className="border-b-2 border-ink/15 pb-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-ink/50">
                <BookOpenText className="h-4 w-4" />
                <p className="mono-label">📖 Padhle Mittar / chapter book</p>
              </div>
              <span className={cn("rounded-full border-2 border-ink/20 px-3 py-1 text-[9px] font-bold uppercase tracking-[0.14em] text-ink", st.bg)}>
                {subject || "Chapter"}
              </span>
            </div>
            <div className="mt-4 flex items-start gap-3">
              <span className={cn("grid h-12 w-12 shrink-0 place-items-center rounded-2xl border-2 border-ink text-2xl", st.bg, st.solidShadow)}>
                {emoji}
              </span>
              <div className="min-w-0">
                <h1 className="serif text-3xl leading-tight sm:text-4xl">
                  <span className="marker-under">{chapter || "Chapter"}</span>
                </h1>
                <p className="mt-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-ink/50">
                  {[subject, source === "cbse" && klass ? `Class ${klass}` : source].filter(Boolean).join(" / ")}
                </p>
              </div>
            </div>
            <p className="mt-3 max-w-2xl text-[12px] leading-relaxed text-ink/60">
              English concept + Hinglish explanation, key points, mistakes, worked examples, formula strip and
              revision cues. Print karke copy mein lagao ya PDF save karo.
            </p>
            {book ? (
              <div className="mt-4 grid grid-cols-3 gap-2">
                <div className={cn("rounded-xl border-2 border-ink p-2.5 text-ink", st.bg)}>
                  <p className="display text-2xl leading-none">{book.topics.length}</p>
                  <p className="mt-1 text-[9px] font-bold uppercase tracking-[0.12em] text-ink/60">topics 🧩</p>
                </div>
                <div className={cn("rounded-xl border-2 border-ink p-2.5 text-ink", toneStyles[tone === "sky" ? "berry" : "sky"].bg)}>
                  <p className="display text-2xl leading-none">{book.examples.length}</p>
                  <p className="mt-1 text-[9px] font-bold uppercase tracking-[0.12em] text-ink/60">examples ✍️</p>
                </div>
                <div className={cn("rounded-xl border-2 border-ink p-2.5 text-ink", toneStyles[tone === "butter" ? "tangerine" : "butter"].bg)}>
                  <p className="display text-2xl leading-none">{book.formulas.length}</p>
                  <p className="mt-1 text-[9px] font-bold uppercase tracking-[0.12em] text-ink/60">formulas 📐</p>
                </div>
              </div>
            ) : null}
          </header>

          <div className="mt-6 xl:grid xl:grid-cols-[minmax(0,1fr)_300px] xl:gap-8">
            <div className="min-w-0">
              {book ? (
                <BookNotes book={book} subject={subject} chapter={chapter || "Chapter"} wide />
              ) : (
                <div className="rounded-2xl border-2 border-dashed border-ink/25 bg-white/50 p-6">
                  <h2 className="display text-xl">{chapter || "Yeh chapter"} ka full book abhi ready nahi hai.</h2>
                  <p className="mt-2 max-w-xl text-[11px] leading-relaxed text-ink/55">
                    Shelf par core notes, formula desk aur question bank available hain. Full book version generate hone ke
                    baad yahi page print/PDF ke liye ready ho jayega.
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <Link
                      href="/app/study"
                      className="inline-flex min-h-10 items-center gap-2 rounded-full bg-ink px-4 text-[11px] font-semibold text-paper"
                    >
                      Open study shelf <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                    <Link
                      href={practiceHref}
                      className="inline-flex min-h-10 items-center gap-2 rounded-full border border-ink/20 px-4 text-[11px] font-semibold text-ink/60"
                    >
                      Practice chapter
                    </Link>
                  </div>
                </div>
              )}
            </div>
            {book ? <ChapterRail book={book} subject={subject} chapter={chapter || "Chapter"} st={st} /> : null}
          </div>

          <footer className="mt-8 flex flex-wrap items-center justify-between gap-2 border-t-2 border-ink/10 pt-4 text-[10px] font-semibold uppercase tracking-[0.12em] text-ink/40">
            <span className="inline-flex items-center gap-1.5"><Sparkles className="h-3.5 w-3.5" /> credited visuals + in-house diagrams</span>
            <span className="inline-flex items-center gap-1.5"><Sigma className="h-3.5 w-3.5" /> formula strip included</span>
          </footer>
        </div>
      </article>
    </main>
  );
}
