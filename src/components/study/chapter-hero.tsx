"use client";

import Image from "next/image";
import { ImageIcon, Sparkles } from "lucide-react";
import { ChapterVisual } from "@/components/study/chapter-visual";
import { cn } from "@/lib/utils";
import { bookSlug } from "@/lib/study-book";
import type { ChapterBook } from "@/lib/study-book";
import type { ChapterVisual as ChapterVisualName } from "@/lib/study-library";
import { toneAt, toneStyles, type ToneStyle } from "@/lib/accents";
import chapterImages from "@/data/chapter-images.json";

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

export function ChapterHero({ book, subject, chapter, visual, st }: { book: ChapterBook; subject: string; chapter: string; visual: ChapterVisualName; st: ToneStyle }) {
  const image = images[bookSlug(subject, chapter)];
  const topics = book.topics.slice(0, 3);

  if (image) {
    return (
      <figure className="overflow-hidden rounded-[1.5rem] border-2 border-ink/20 bg-[#fffdf6] shadow-[6px_6px_0_0_rgba(11,11,12,0.12)]">
        <div className="flex items-center justify-between gap-2 border-b-2 border-ink/10 px-3 py-2">
          <p className="mono-label flex items-center gap-1.5 text-ink/45">
            <ImageIcon className="h-3.5 w-3.5" /> Fig 1.0 · chapter visual
          </p>
          <span className="rounded-full border border-ink/20 bg-white px-2 py-0.5 text-[8px] font-bold uppercase tracking-[0.12em] text-ink/50">
            free source · credited
          </span>
        </div>
        <div className="flex min-h-[190px] items-center justify-center bg-white p-2 sm:min-h-[240px]">
          <Image
            src={image.src}
            alt={`${chapter} — chapter visual`}
            width={image.width}
            height={image.height}
            sizes="(min-width: 1500px) 1400px, 94vw"
            unoptimized={image.src.endsWith(".gif")}
            className="max-h-[300px] w-full object-contain sm:max-h-[360px]"
          />
        </div>
        <figcaption className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-t-2 border-ink/10 px-3 py-2 text-[9px] font-semibold leading-snug text-ink/50">
          <span className="min-w-0">
            {chapter} · <span className="text-ink/40">Wikimedia Commons</span>
          </span>
          <span className="flex min-w-0 items-center gap-1 text-[8px] font-bold uppercase tracking-[0.08em] text-ink/40">
            <a href={image.source} target="_blank" rel="noreferrer" title={image.title} className="max-w-[180px] truncate underline decoration-ink/20 underline-offset-2 hover:text-ink">
              {image.author}
            </a>
            <span aria-hidden>·</span>
            {image.licenseUrl ? (
              <a href={image.licenseUrl} target="_blank" rel="noreferrer" className="shrink-0 underline decoration-ink/20 underline-offset-2 hover:text-ink">
                {image.license}
              </a>
            ) : (
              <span className="shrink-0">{image.license}</span>
            )}
          </span>
        </figcaption>
      </figure>
    );
  }

  return (
    <figure className={cn("notebook-page relative overflow-hidden rounded-[1.5rem] border-2 border-ink/20 shadow-[6px_6px_0_0_rgba(11,11,12,0.12)]", st.bg)}>
      <div className="pointer-events-none absolute inset-0 notebook-lines opacity-30" aria-hidden />
      <ChapterVisual visual={visual} size={210} className="pointer-events-none absolute -right-5 -top-6 text-ink/10 sm:opacity-100" />
      <div className="relative flex items-center justify-between gap-2 border-b-2 border-ink/10 px-4 py-2.5 sm:px-5">
        <p className="mono-label flex items-center gap-1.5 text-ink/50">
          <Sparkles className="h-3.5 w-3.5" /> Fig 1.0 · chapter visual
        </p>
        <span className="rounded-full border-2 border-ink/15 bg-paper/70 px-2 py-0.5 text-[8px] font-bold uppercase tracking-[0.12em] text-ink/50">
          original · in-house
        </span>
      </div>
      <div className="relative flex min-h-[170px] flex-col justify-end gap-3 p-4 sm:min-h-[210px] sm:p-6">
        <div className="max-w-2xl">
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-ink/50">{subject} · {book.topics.length} topics</p>
          <h2 className="serif mt-1 text-2xl leading-tight text-ink/85 sm:text-3xl">{chapter}</h2>
          <p className="mt-1.5 max-w-xl text-[11px] font-semibold leading-relaxed text-ink/55">{book.keyPoints[0] ?? book.visualCues[0] ?? "Chapter map aur topic visuals neeche open hain."}</p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {topics.map((topic, index) => {
            const t = toneStyles[toneAt(index)];
            return (
              <span key={topic.title} className={cn("max-w-full truncate rounded-full border px-2.5 py-1 text-[9px] font-bold text-ink/65", t.border, t.soft)}>
                {index + 1}. {topic.title}
              </span>
            );
          })}
          {book.topics.length > 3 ? <span className="rounded-full border border-ink/15 px-2.5 py-1 text-[9px] font-bold text-ink/45">+{book.topics.length - 3} more</span> : null}
        </div>
      </div>
    </figure>
  );
}

