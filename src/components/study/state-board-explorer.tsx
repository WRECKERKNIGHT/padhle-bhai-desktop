"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, BookOpenCheck, GraduationCap, Layers3 } from "lucide-react";
import {
  boardById,
  boards,
  patternForBoard,
  studyClassLevels,
  subjectsForClass,
  totalChapters,
  type BoardAccent,
  type StudyClass,
} from "@/lib/study-library";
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

const quickBoards = ["cbse", "up", "maharashtra", "bihar", "tamil-nadu", "karnataka"];

export function StateBoardExplorer() {
  const [boardId, setBoardId] = useState("cbse");
  const [klass, setKlass] = useState<StudyClass>(10);
  const board = boardById(boardId);
  const pattern = useMemo(() => patternForBoard(board.id, klass), [board.id, klass]);
  const chapters = useMemo(() => totalChapters(board.id, klass), [board.id, klass]);
  const subjects = subjectsForClass(klass);

  return (
    <section className="mt-10 overflow-hidden rounded-[1.75rem] border border-line bg-ink-2">
      <div className="relative grid gap-0 lg:grid-cols-[1.05fr_0.95fr]">
        <div className="p-5 sm:p-7">
          <div className="flex flex-wrap items-center gap-2">
            <p className="mono-label text-lime">Board shelf</p>
            <span className="rounded-full border border-line px-2 py-0.5 text-[9px] text-paper/35">
              {boards.length} boards · classes 9–12
            </span>
          </div>
          <h2 className="display mt-3 text-3xl text-balance sm:text-4xl">
            Your board. <span className="serif italic text-paper/50">Your paper pattern.</span>
          </h2>
          <p className="mt-2 max-w-lg text-[12px] leading-relaxed text-paper/45">
            Open chapter notes, formula or recall sheets, sample-paper rehearsal and a difficulty-sorted bank. The shelf
            follows the board you actually sit for.
          </p>

          <div className="mt-5 grid gap-3 sm:grid-cols-[1fr_auto]">
            <label className="flex min-w-0 items-center gap-2 rounded-xl border border-line bg-ink px-3">
              <GraduationCap className="h-4 w-4 shrink-0 text-lime" />
              <span className="sr-only">Choose board</span>
              <select
                value={board.id}
                onChange={(event) => setBoardId(event.target.value)}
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
              </select>
            </label>
            <div className="flex gap-1.5">
              {studyClassLevels.map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setKlass(value)}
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
          </div>

          <div className="mt-4 flex flex-wrap gap-1.5">
            {boards
              .filter((item) => quickBoards.includes(item.id))
              .map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setBoardId(item.id)}
                  className={cn(
                    "rounded-full border px-2.5 py-1 text-[10px] transition",
                    board.id === item.id
                      ? "border-lime bg-lime/10 text-lime"
                      : "border-line text-paper/35 hover:border-lime/30 hover:text-paper/65",
                  )}
                >
                  {item.short}
                </button>
              ))}
            <span className="px-1 py-1 text-[10px] text-paper/20">+ more in the selector</span>
          </div>
        </div>

        <div className="relative flex flex-col justify-between border-t border-line bg-ink p-5 sm:p-7 lg:border-l lg:border-t-0">
          <div className={cn("absolute inset-x-0 top-0 h-1", accentBg[board.accent])} />
          <div>
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className={cn("mono-label", accentText[board.accent])}>{board.short}</p>
                <h3 className="display mt-1 text-2xl leading-tight">{board.name}</h3>
              </div>
              <span className="rounded-full border border-line px-2 py-1 text-[9px] text-paper/35">
                Class {klass}
              </span>
            </div>
            <p className="mt-3 text-[11px] leading-relaxed text-paper/45">{board.line}</p>
            <div className="mt-4 grid grid-cols-3 gap-2 text-center">
              {[
                { label: "Subjects", value: String(subjects.length) },
                { label: "Chapters", value: String(chapters) },
                { label: "Paper", value: `${pattern.durationMinutes}m` },
              ].map((item) => (
                <div key={item.label} className="rounded-xl border border-line bg-ink-2 px-2 py-2.5">
                  <p className="mono-label text-paper/25">{item.label}</p>
                  <p className="display mt-1 text-lg text-paper/80">{item.value}</p>
                </div>
              ))}
            </div>
            <div className="mt-3 flex items-start gap-2 rounded-xl border border-line bg-ink-2 px-3 py-2.5 text-[10px] leading-relaxed text-paper/40">
              <Layers3 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-lime/70" />
              <span>{board.paperLine}</span>
            </div>
          </div>

          <div className="mt-5 flex flex-col gap-2 sm:flex-row">
            <Link
              href={`/app/study?board=${board.id}&class=${klass}`}
              className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-full bg-lime px-4 text-xs font-semibold text-ink transition hover:bg-paper"
            >
              <BookOpenCheck className="h-4 w-4" /> Open study shelf
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <a
              href={board.official}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full border border-line px-4 text-[11px] font-semibold text-paper/45 transition hover:border-lime/40 hover:text-lime"
            >
              Official <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>
          <p className="mt-3 text-[9px] leading-relaxed text-paper/25">
            Paper maps are calibrated revision guides. Check {board.sourceLabel} before exam day.
          </p>
        </div>
      </div>
    </section>
  );
}
