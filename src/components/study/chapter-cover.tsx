import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, ImageIcon, Sparkles } from "lucide-react";
import { ChapterVisual } from "@/components/study/chapter-visual";
import { readableLatex } from "@/components/ui/math-text";
import { bookSlug } from "@/lib/study-book";
import { subjectTone, toneStyles } from "@/lib/accents";
import { cn } from "@/lib/utils";
import chapterImages from "@/data/chapter-images.json";
import type { ChapterVisual as ChapterVisualName } from "@/lib/study-library";

type ChapterImage = {
  src: string;
  alt: string;
  title: string;
  author: string;
  license: string;
  licenseUrl: string;
  source: string;
  width: number;
  height: number;
};

const images = chapterImages as Record<string, ChapterImage>;

function CodedPoster({
  subject,
  visual,
  formula,
}: {
  subject: string;
  visual: ChapterVisualName;
  formula?: string;
}) {
  const st = toneStyles[subjectTone(subject)];
  return (
    <div className={cn("absolute inset-0 overflow-hidden", st.bg)}>
      <div className="dot-grid absolute inset-0 opacity-25" aria-hidden />
      <div className="absolute -right-16 -top-20 h-64 w-64 rounded-full bg-paper/35 blur-2xl" aria-hidden />
      <div className="absolute -bottom-8 -left-12 h-48 w-48 rounded-full bg-ink/10 blur-2xl" aria-hidden />
      <div className="absolute inset-x-0 top-0 h-1.5 bg-ink/20" aria-hidden />
      <ChapterVisual
        visual={visual}
        size={300}
        className="pointer-events-none absolute -right-6 top-2 text-ink/25 sm:right-4 sm:top-4"
      />
      <div className="absolute left-4 top-4 flex flex-col gap-1.5 sm:left-6 sm:top-6">
        <span className="inline-flex w-fit items-center gap-1.5 rounded-full border-2 border-ink/20 bg-paper/70 px-2.5 py-1 text-[9px] font-black uppercase tracking-[0.14em] text-ink/55">
          <Sparkles className="h-3 w-3" /> In-house visual
        </span>
        <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-ink/45">{subject}</span>
      </div>
      {formula ? (
        <p className="absolute bottom-16 left-4 max-w-[58%] rounded-xl border-2 border-ink/15 bg-paper/75 px-3 py-2 text-[11px] font-semibold leading-snug text-ink/70 shadow-[2px_2px_0_0_rgba(11,11,12,0.08)] sm:left-6 sm:text-xs">
          {readableLatex(formula)}
        </p>
      ) : null}
    </div>
  );
}

export function ChapterCover({
  subject,
  chapter,
  visual,
  href,
  compact = false,
  formula,
}: {
  subject: string;
  chapter: string;
  visual: ChapterVisualName;
  href?: string;
  compact?: boolean;
  formula?: string;
}) {
  const image = images[bookSlug(subject, chapter)];

  return (
    <figure className="overflow-hidden rounded-[1.4rem] border-2 border-ink/20 bg-paper shadow-[5px_5px_0_0_rgba(11,11,12,0.12)]">
      <div className={cn("relative w-full", compact ? "aspect-[16/8]" : "aspect-[16/7] sm:aspect-[16/6]")}>
        {image ? (
          <Image
            src={image.src}
            alt={`${chapter} chapter visual`}
            fill
            sizes="(min-width: 1280px) 760px, 92vw"
            unoptimized={image.src.endsWith(".gif")}
            className="object-cover"
            priority={false}
          />
        ) : (
          <CodedPoster subject={subject} visual={visual} formula={formula} />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/30 to-ink/5" aria-hidden />
        <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-3 p-4 sm:p-5">
          <div className="min-w-0">
            <p className="mono-label text-paper/70">{subject} · chapter visual</p>
            <h3 className="display mt-1 max-w-2xl text-2xl leading-tight text-paper sm:text-3xl">{chapter}</h3>
          </div>
          {href ? (
            <Link
              href={href}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-12 shrink-0 items-center gap-2 rounded-full bg-lime px-5 text-sm font-black text-ink shadow-[3px_3px_0_0_#0B0B0C] transition hover:-translate-y-0.5 hover:bg-lime/90"
            >
              Open in new tab
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          ) : null}
        </div>
      </div>
      <figcaption className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-t-2 border-ink/10 px-3 py-2 text-[9px] font-semibold text-ink/45">
        {image ? (
          <>
            <span className="inline-flex items-center gap-1.5">
              <ImageIcon className="h-3 w-3" /> {image.title}
            </span>
            <span className="inline-flex items-center gap-1.5">
              {image.author} · {image.license}
            </span>
          </>
        ) : (
          <>
            <span className="inline-flex items-center gap-1.5">
              <Sparkles className="h-3 w-3" /> Coded in the app
            </span>
            <span>No stock image needed · original chapter poster</span>
          </>
        )}
      </figcaption>
    </figure>
  );
}
