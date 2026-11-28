"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Check, NotebookPen, Search } from "lucide-react";
import { MathText } from "@/components/ui/math-text";
import { handwrittenNotes } from "@/lib/handwritten-notes";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

const subjects = ["All", "Physics", "Chemistry", "Mathematics", "Biology"] as const;

export function HandwrittenNotes() {
  const upsertNote = useStore((state) => state.upsertNote);
  const [subject, setSubject] = useState<(typeof subjects)[number]>("All");
  const [query, setQuery] = useState("");
  const [savedId, setSavedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return handwrittenNotes.filter((note) => {
      if (subject !== "All" && note.subject !== subject) return false;
      if (
        needle &&
        !`${note.title} ${note.chapter} ${note.lines.join(" ")} ${note.mnemonic}`
          .toLowerCase()
          .includes(needle)
      ) {
        return false;
      }
      return true;
    });
  }, [query, subject]);

  function saveNote(note: (typeof handwrittenNotes)[number]) {
    const body = [
      ...note.lines,
      "",
      "Formulas:",
      ...note.formulas,
      "",
      `Mnemonic: ${note.mnemonic}`,
      `Exam tip: ${note.examTip}`,
    ].join("\n");

    upsertNote({
      id: `hand-${note.id}`,
      title: note.title,
      body,
      subject: note.subject,
      chapter: note.chapter,
      tags: ["handwritten", "short-note"],
      updatedAt: new Date().toISOString(),
      kind: "short",
      pinned: false,
    });
    setSavedId(note.id);
    window.setTimeout(() => setSavedId((current) => (current === note.id ? null : current)), 1600);
  }

  return (
    <div className="mx-auto max-w-5xl">
      <Link
        href="/app/notes"
        className="inline-flex items-center gap-1.5 text-[11px] text-paper/40 transition hover:text-lime"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Back to notes
      </Link>

      <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mono-label text-lime">Handwritten short notes</p>
          <h1 className="display mt-2 text-4xl sm:text-5xl">
            Ek page. <span className="serif italic text-paper/50">Poora chapter.</span>
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-paper/50">
            Original one-page revision sheets in a handwritten style. Read, save to your notes, and revise
            before a mock. No copied coaching material — these are written in-house.
          </p>
        </div>
        <Link
          href="/app/notes"
          className="inline-flex items-center justify-center gap-2 rounded-full border border-line px-4 py-2.5 text-xs font-semibold text-paper/60 transition hover:border-lime hover:text-lime"
        >
          <NotebookPen className="h-3.5 w-3.5" /> Open notes desk
        </Link>
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {subjects.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setSubject(item)}
              className={cn(
                "rounded-full border px-3.5 py-1.5 text-[11px] transition",
                subject === item ? "border-lime bg-lime text-ink" : "border-line text-paper/50",
              )}
              aria-pressed={subject === item}
            >
              {item}
            </button>
          ))}
        </div>
        <label className="relative block sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-paper/25" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search chapter or formula"
            className="h-10 w-full rounded-full border border-line bg-ink px-9 text-xs text-paper outline-none transition focus:border-lime"
          />
        </label>
      </div>

      <div className="mt-5 grid gap-5 md:grid-cols-2">
        {filtered.map((note, index) => (
          <article
            key={note.id}
            className={cn(
              "paper-card relative overflow-hidden p-5 sm:p-6",
              index % 2 === 0 ? "rotate-[-0.35deg]" : "rotate-[0.35deg]",
            )}
          >
            <div className="absolute left-0 top-0 h-1.5 w-full bg-lime/80" />
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="mono-label text-ink/35">{note.subject}</p>
                <h2 className="hand mt-1 text-3xl leading-none text-ink">{note.title}</h2>
                <p className="mt-1 text-[11px] text-ink/45">{note.chapter}</p>
              </div>
              <span className="rotate-3 rounded-sm border border-ink/20 px-2 py-1 text-[9px] font-bold uppercase tracking-[0.14em] text-ink/35">
                Short note
              </span>
            </div>

            <ul className="mt-4 space-y-2">
              {note.lines.map((line) => (
                <li key={line} className="flex gap-2 text-[15px] leading-snug text-ink/75">
                  <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-ink/40" />
                  <span className="hand text-[19px] leading-tight">{line}</span>
                </li>
              ))}
            </ul>

            <div className="mt-4 rounded-xl border border-ink/10 bg-ink/[0.04] p-3">
              <p className="mono-label text-ink/30">Formula strip</p>
              <div className="mt-1.5 space-y-1">
                {note.formulas.map((formula) => (
                  <MathText key={formula} className="block font-serif text-sm text-ink/75">
                    {formula}
                  </MathText>
                ))}
              </div>
            </div>

            <div className="mt-3 grid gap-2 text-[11px] leading-relaxed">
              <p className="text-ink/55">
                <span className="font-semibold text-ink/75">Yaad rakh: </span>
                {note.mnemonic}
              </p>
              <p className="text-ink/55">
                <span className="font-semibold text-ink/75">Exam tip: </span>
                {note.examTip}
              </p>
            </div>

            <button
              type="button"
              onClick={() => saveNote(note)}
              className={cn(
                "mt-4 inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-[11px] font-semibold transition",
                savedId === note.id
                  ? "border-ink/20 bg-ink text-paper"
                  : "border-ink/25 text-ink/60 hover:bg-ink hover:text-paper",
              )}
            >
              {savedId === note.id ? <Check className="h-3.5 w-3.5" /> : <NotebookPen className="h-3.5 w-3.5" />}
              {savedId === note.id ? "Saved to notes" : "Save to notes"}
            </button>
          </article>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-line bg-ink-2 p-6 text-center">
          <p className="text-sm text-paper/50">Is filter mein note nahi mila.</p>
          <button
            type="button"
            onClick={() => {
              setSubject("All");
              setQuery("");
            }}
            className="mt-3 rounded-full border border-line px-4 py-2 text-[11px] font-semibold text-paper/50 transition hover:border-lime hover:text-lime"
          >
            Reset
          </button>
        </div>
      ) : null}

      <p className="mt-6 text-center text-[10px] leading-relaxed text-paper/25">
        Notes are original PADHLE MITTAR study aids, not official exam material. Always cross-check with your
        textbook and syllabus.
      </p>
    </div>
  );
}
