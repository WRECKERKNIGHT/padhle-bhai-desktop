"use client";

import { useState } from "react";
import { Shuffle } from "lucide-react";
import { MemeSticker, MemeTag } from "@/components/brand/meme-stickers";
import { dailyMemeIndex, memeWall } from "@/lib/memes";

export function MemeDrop() {
  const [index, setIndex] = useState(dailyMemeIndex());
  const meme = memeWall[index];

  return (
    <section className="ink-card relative overflow-hidden p-5">
      <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-lime/10 blur-2xl" />
      <div className="relative flex items-start justify-between">
        <div>
          <p className="mono-label text-paper/35">Meme drop</p>
          <p className="mt-1 text-[11px] text-paper/30">Today's sticker. Indian Insta trend energy, study reality check.</p>
        </div>
        <button
          type="button"
          onClick={() => setIndex((current) => (current + 1) % memeWall.length)}
          className="inline-flex h-8 items-center gap-1.5 rounded-full border border-line px-3 text-[11px] text-paper/50 transition hover:border-lime hover:text-lime"
        >
          <Shuffle className="h-3 w-3" />
          Next
        </button>
      </div>

      <div className="relative mt-4 flex items-center gap-4">
        <MemeSticker art={meme.art} rotate={-4} tone="lime" className="h-20 w-20 shrink-0" />
        <div className="min-w-0">
          <MemeTag>{meme.tag}</MemeTag>
          <p className="mt-2 text-sm font-medium leading-snug text-paper/80">{meme.line}</p>
        </div>
      </div>
    </section>
  );
}
