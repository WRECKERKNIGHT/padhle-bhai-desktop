"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowRight,
  Download,
  FileText,
  Layers,
  ListChecks,
  NotebookPen,
  Pin,
  PinOff,
  Plus,
  Save,
  Search,
  Sparkles,
  Trash2,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { chaptersFor, syllabusSubjects } from "@/lib/syllabus";
import { useStore } from "@/lib/store";
import { useMounted } from "@/lib/use-mounted";
import { cn, dateKey } from "@/lib/utils";
import type { Note } from "@/lib/types";

type NoteMode = "all" | "pinned" | "short";
type Flashcard = { front: string; back: string };

export function parseFlashcards(text: string): Flashcard[] {
  const cards: Flashcard[] = [];
  let front: string | null = null;

  for (const raw of text.split(/\r?\n/)) {
    const line = raw
      .replace(/^[-*•]\s*/, "")
      .replace(/^\d+[.)]\s*/, "")
      .replace(/[*_`#>]/g, "")
      .trim();
    if (!line) continue;

    const question = line.match(/^(?:Q\d*|Question\s*\d*|Front)\s*[:.\-]\s*(.+)$/i);
    if (question) {
      front = question[1].trim();
      continue;
    }

    const answer = line.match(/^(?:A\d*|Answer\s*\d*|Back)\s*[:.\-]\s*(.+)$/i);
    if (answer && front) {
      cards.push({ front, back: answer[1].trim() });
      front = null;
    }
  }

  return cards.slice(0, 20);
}

const templates = [
  {
    id: "concept",
    label: "Concept",
    body: "Concept:\n\nWhy it works:\n\nFormula / rule:\n\nOne trap:\n\nRecall question:",
  },
  {
    id: "formula",
    label: "Formula",
    body: "Formula:\n\nVariables:\n\nWhen to use:\n\nWhen it fails:\n\nOne solved example:",
  },
  {
    id: "mistake",
    label: "Mistake",
    body: "What I got wrong:\n\nWhy I got it wrong:\n\nCorrect approach:\n\nHow I will spot it next time:",
  },
  {
    id: "lecture",
    label: "Lecture",
    body: "Lecture / chapter:\n\n3 things I remember:\n\n1 doubt I still have:\n\n5-minute revision:",
  },
] as const;

function newNote(subject: string, chapter: string, kind: Note["kind"] = "long"): Note {
  return {
    id: `note-${Date.now().toString(36)}`,
    title: chapter || (kind === "short" ? "Quick note" : "Untitled note"),
    body: "",
    subject,
    chapter: chapter || "",
    tags: [],
    kind,
    pinned: false,
    updatedAt: new Date().toISOString(),
  };
}

export function NotesWorkspace() {
  const params = useSearchParams();
  const mounted = useMounted();
  const profile = useStore((state) => state.profile);
  const notes = useStore((state) => state.notes);
  const upsertNote = useStore((state) => state.upsertNote);
  const deleteNote = useStore((state) => state.deleteNote);

  const exam = profile?.exam ?? "jee-main";
  const subjects = syllabusSubjects(exam);
  const initialSubject = params.get("subject") ?? subjects[0] ?? "Physics";
  const initialChapter = params.get("chapter") ?? "";

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [draft, setDraft] = useState<Note>(() => ({
    id: "note-draft",
    title: initialChapter || "Untitled note",
    body: "",
    subject: initialSubject,
    chapter: initialChapter,
    tags: [],
    kind: "long",
    pinned: false,
    updatedAt: "",
  }));
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState(params.get("subject") ?? "All");
  const [mode, setMode] = useState<NoteMode>("all");
  const [quick, setQuick] = useState("");
  const [ai, setAi] = useState<{ label: string; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [cards, setCards] = useState<Flashcard[]>([]);
  const [cardIndex, setCardIndex] = useState(0);
  const [cardFlipped, setCardFlipped] = useState(false);
  const [reviewing, setReviewing] = useState(false);

  const bodyCards = useMemo(() => parseFlashcards(draft.body), [draft.body]);
  const activeCards = cards.length ? cards : bodyCards;
  const activeCard = activeCards[cardIndex];

  const filtered = useMemo(() => {
    const query = search.toLowerCase().trim();
    return notes
      .filter((note) => {
        const subjectMatch = filter === "All" || note.subject === filter;
        const modeMatch =
          mode === "all" ? true : mode === "pinned" ? Boolean(note.pinned) : note.kind === "short";
        const queryMatch =
          !query ||
          note.title.toLowerCase().includes(query) ||
          note.body.toLowerCase().includes(query) ||
          note.tags.some((tag) => tag.toLowerCase().includes(query));
        return subjectMatch && modeMatch && queryMatch;
      })
      .sort((a, b) => {
        if (Boolean(a.pinned) !== Boolean(b.pinned)) return a.pinned ? -1 : 1;
        return b.updatedAt.localeCompare(a.updatedAt);
      });
  }, [filter, mode, notes, search]);

  const wordCount = draft.body.trim() ? draft.body.trim().split(/\s+/).length : 0;

  function open(note: Note) {
    setSelectedId(note.id);
    setDraft({ ...note, kind: note.kind ?? "long", pinned: Boolean(note.pinned) });
    setAi(null);
    setCards([]);
    setCardIndex(0);
    setCardFlipped(false);
    setReviewing(false);
  }

  function blank(kind: Note["kind"] = "long") {
    setSelectedId(null);
    setDraft(newNote(filter === "All" ? initialSubject : filter, "", kind));
    setAi(null);
    setCards([]);
    setCardIndex(0);
    setCardFlipped(false);
    setReviewing(false);
  }

  function save() {
    const note: Note = { ...draft, kind: draft.kind ?? "long", updatedAt: new Date().toISOString() };
    upsertNote(note);
    setSelectedId(note.id);
    setDraft(note);
  }

  function togglePin(note: Note) {
    const next = { ...note, pinned: !note.pinned, updatedAt: new Date().toISOString() };
    upsertNote(next);
    if (draft.id === note.id) setDraft(next);
  }

  function quickSave() {
    const text = quick.trim();
    if (!text) return;
    const note: Note = {
      id: `note-${Date.now().toString(36)}`,
      title: text.length > 46 ? `${text.slice(0, 46)}...` : text,
      body: text,
      subject: filter === "All" ? initialSubject : filter,
      chapter: "",
      tags: ["quick"],
      kind: "short",
      pinned: false,
      updatedAt: new Date().toISOString(),
    };
    upsertNote(note);
    setQuick("");
    setSelectedId(note.id);
    setDraft(note);
    setAi(null);
    setCards([]);
    setCardIndex(0);
    setCardFlipped(false);
    setReviewing(false);
  }

  function applyTemplate(body: string) {
    setDraft((current) => ({
      ...current,
      body: current.body.trim() ? `${current.body.trim()}\n\n${body}` : body,
    }));
  }

  function exportNote() {
    const markdown = [
      `# ${draft.title || "Untitled note"}`,
      "",
      `- Subject: ${draft.subject}`,
      draft.chapter ? `- Chapter: ${draft.chapter}` : "",
      draft.tags.length ? `- Tags: ${draft.tags.join(", ")}` : "",
      "",
      draft.body,
    ]
      .filter(Boolean)
      .join("\n");
    const url = URL.createObjectURL(new Blob([markdown], { type: "text/markdown;charset=utf-8" }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${(draft.title || "note").replace(/[^a-z0-9]+/gi, "-").toLowerCase()}.md`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  async function makeAi(label: "revision" | "flashcards") {
    if (!draft.body.trim()) return;
    setBusy(true);
    setAi(null);
    try {
      const request =
        label === "flashcards"
          ? `Make 5 active-recall flashcards from these notes. Use "Q:" and "A:" lines only.\n\nTitle: ${draft.title}\nSubject: ${draft.subject}\nChapter: ${draft.chapter}\n\n${draft.body.slice(0, 4000)}`
          : `Turn these notes into a short revision card. Keep it under 180 words.\n\nTitle: ${draft.title}\nSubject: ${draft.subject}\nChapter: ${draft.chapter}\n\n${draft.body.slice(0, 4000)}`;
      const response = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "note",
          context: { name: profile?.name, exam, klass: profile?.klass },
          messages: [{ role: "user", content: request }],
        }),
      });
      const payload = (await response.json()) as { reply?: string; error?: string };
      const text = payload.reply ?? payload.error ?? "Could not make that.";
      setAi({ label, text });
      if (label === "flashcards") {
        const parsed = parseFlashcards(text);
        setCards(parsed);
        setCardIndex(0);
        setCardFlipped(false);
        setReviewing(parsed.length > 0);
      }
    } catch {
      setAi({ label, text: "AI unavailable. Your note is safe." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-6xl">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mono-label text-lime">Notes</p>
          <h1 className="display mt-2 text-4xl sm:text-5xl">Kaagaz nahi, phir bhi yaad.</h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-paper/50">
            Main notes, short notes and pinned formulas in one place. Every note stays attached to a subject
            and chapter so practice, lectures and the planner can find it.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/app/notes/handwritten"
            className="inline-flex h-10 items-center justify-center gap-2 rounded-full border border-line px-4 text-xs font-semibold text-paper/60 transition hover:border-lime hover:text-lime"
          >
            <NotebookPen className="h-4 w-4" /> Handwritten notes
          </Link>
          <Button onClick={() => blank("short")} variant="outline" size="md">
            <Zap className="h-4 w-4" /> Short note
          </Button>
          <Button onClick={() => blank("long")} size="md">
            <Plus className="h-4 w-4" /> New note
          </Button>
        </div>
      </div>

      <section className="mt-6 rounded-[1.5rem] border border-lime/25 bg-lime/[0.04] p-4 sm:p-5">
        <div className="flex items-center gap-2">
          <Zap className="h-4 w-4 text-lime" />
          <p className="text-sm font-semibold">10-second capture</p>
        </div>
        <p className="mt-1 text-xs text-paper/40">One formula, one trap, one line. Save it before you forget.</p>
        <div className="mt-3 flex gap-2">
          <input
            value={quick}
            onChange={(event) => setQuick(event.target.value.slice(0, 500))}
            onKeyDown={(event) => {
              if (event.key === "Enter") quickSave();
            }}
            placeholder="e.g. In SHM, acceleration is always opposite to displacement."
            className="h-11 min-w-0 flex-1 rounded-full border border-line bg-ink px-4 text-xs text-paper outline-none focus:border-lime"
          />
          <Button onClick={quickSave} disabled={!quick.trim()} size="md">
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">Save short</span>
          </Button>
        </div>
      </section>

      <div className="mt-6 grid gap-4 lg:grid-cols-[310px_1fr]">
        <aside className="ink-card h-fit p-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-paper/25" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search notes, tags..."
              className="h-9 w-full rounded-xl border border-line bg-ink pl-8 pr-3 text-xs outline-none focus:border-lime"
            />
          </div>

          <div className="mt-2 flex gap-1 rounded-full border border-line p-1">
            {(
              [
                ["all", "All"],
                ["pinned", "Pinned"],
                ["short", "Short"],
              ] as [NoteMode, string][]
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setMode(id)}
                className={cn(
                  "flex-1 rounded-full px-2 py-1 text-[10px] font-medium transition",
                  mode === id ? "bg-lime text-ink" : "text-paper/45 hover:text-paper",
                )}
                aria-pressed={mode === id}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="mt-2 flex flex-wrap gap-1.5">
            {["All", ...subjects].map((subject) => (
              <button
                key={subject}
                type="button"
                onClick={() => setFilter(subject)}
                className={cn(
                  "rounded-full border px-2.5 py-1 text-[10px] transition",
                  filter === subject ? "border-lime bg-lime text-ink" : "border-line text-paper/45",
                )}
              >
                {subject}
              </button>
            ))}
          </div>

          <ul className="mt-3 max-h-[52vh] space-y-1 overflow-y-auto">
            {filtered.length === 0 ? (
              <li className="px-2 py-8 text-center text-[11px] text-paper/30">
                No notes here yet. Capture one above.
              </li>
            ) : (
              filtered.map((note) => (
                <li key={note.id} className="flex items-stretch gap-1">
                  <button
                    type="button"
                    onClick={() => open(note)}
                    className={cn(
                      "min-w-0 flex-1 rounded-xl px-3 py-2.5 text-left transition",
                      selectedId === note.id ? "bg-lime text-ink" : "hover:bg-paper/5",
                    )}
                  >
                    <span className="flex items-center gap-1.5">
                      {note.pinned ? <Pin className="h-3 w-3 shrink-0" /> : null}
                      <span className="block truncate text-xs font-medium">{note.title}</span>
                    </span>
                    <span
                      className={cn(
                        "mt-0.5 block truncate text-[10px]",
                        selectedId === note.id ? "text-ink/60" : "text-paper/30",
                      )}
                    >
                      {note.kind === "short" ? "Short" : "Note"} · {note.subject}
                      {note.chapter ? ` · ${note.chapter}` : ""} · {note.updatedAt.slice(0, 10)}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => togglePin(note)}
                    aria-label={note.pinned ? `Unpin ${note.title}` : `Pin ${note.title}`}
                    className={cn(
                      "grid w-7 shrink-0 place-items-center rounded-lg transition",
                      note.pinned ? "text-lime" : "text-paper/20 hover:text-paper/60",
                    )}
                  >
                    {note.pinned ? <PinOff className="h-3 w-3" /> : <Pin className="h-3 w-3" />}
                  </button>
                </li>
              ))
            )}
          </ul>
        </aside>

        <section className="ink-card p-4 sm:p-5">
          <div className="grid gap-2 sm:grid-cols-[1fr_150px_170px_110px]">
            <input
              value={draft.title}
              onChange={(event) => setDraft({ ...draft, title: event.target.value })}
              placeholder="Note title"
              className="h-10 rounded-xl border border-line bg-ink px-3 text-sm font-medium outline-none focus:border-lime"
            />
            <select
              value={draft.subject}
              onChange={(event) => setDraft({ ...draft, subject: event.target.value, chapter: "" })}
              className="h-10 rounded-xl border border-line bg-ink px-3 text-xs outline-none focus:border-lime"
            >
              {subjects.map((subject) => (
                <option key={subject} value={subject} className="bg-ink">
                  {subject}
                </option>
              ))}
            </select>
            <select
              value={draft.chapter}
              onChange={(event) => setDraft({ ...draft, chapter: event.target.value })}
              className="h-10 rounded-xl border border-line bg-ink px-3 text-xs outline-none focus:border-lime"
            >
              <option value="" className="bg-ink">
                No chapter
              </option>
              {chaptersFor(exam, draft.subject).map((chapter) => (
                <option key={chapter.name} value={chapter.name} className="bg-ink">
                  {chapter.name}
                </option>
              ))}
            </select>
            <select
              value={draft.kind ?? "long"}
              onChange={(event) => setDraft({ ...draft, kind: event.target.value as Note["kind"] })}
              className="h-10 rounded-xl border border-line bg-ink px-3 text-xs outline-none focus:border-lime"
            >
              <option value="long" className="bg-ink">
                Main note
              </option>
              <option value="short" className="bg-ink">
                Short note
              </option>
            </select>
          </div>

          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            <span className="mono-label mr-1 text-paper/25">Template</span>
            {templates.map((template) => (
              <button
                key={template.id}
                type="button"
                onClick={() => applyTemplate(template.body)}
                className="rounded-full border border-line px-2.5 py-1 text-[10px] text-paper/45 transition hover:border-lime/50 hover:text-lime"
              >
                {template.label}
              </button>
            ))}
          </div>

          <input
            value={draft.tags.join(", ")}
            onChange={(event) =>
              setDraft({
                ...draft,
                tags: event.target.value
                  .split(",")
                  .map((tag) => tag.trim())
                  .filter(Boolean)
                  .slice(0, 6),
              })
            }
            placeholder="Tags, comma separated"
            className="mt-2 h-9 w-full rounded-xl border border-line bg-ink px-3 text-xs outline-none focus:border-lime"
          />

          <textarea
            value={draft.body}
            onChange={(event) => setDraft({ ...draft, body: event.target.value })}
            placeholder={"Concept:\n\nFormula:\n\nWhere I messed up:\n\nRecall question:"}
            rows={14}
            className="mt-2 w-full resize-y rounded-2xl border border-line bg-ink px-3 py-3 text-sm leading-relaxed text-paper outline-none focus:border-lime"
          />

          <div className="mt-2 flex items-center justify-between text-[10px] text-paper/25">
            <span>{wordCount} words</span>
            <span>Tip: press the template above, then fill the blanks.</span>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <Button onClick={save} size="sm">
              <Save className="h-3.5 w-3.5" /> Save note
            </Button>
            <Button onClick={() => makeAi("revision")} disabled={busy || !draft.body.trim()} variant="outline" size="sm">
              <Sparkles className="h-3.5 w-3.5" /> {busy ? "Making..." : "Revision card"}
            </Button>
            <Button onClick={() => makeAi("flashcards")} disabled={busy || !draft.body.trim()} variant="outline" size="sm">
              <Layers className="h-3.5 w-3.5" /> Flashcards
            </Button>
            {activeCards.length ? (
              <Button
                onClick={() => {
                  setCardIndex(0);
                  setCardFlipped(false);
                  setReviewing(true);
                }}
                variant="outline"
                size="sm"
              >
                <Layers className="h-3.5 w-3.5" /> Review {activeCards.length}
              </Button>
            ) : null}
            <Button onClick={exportNote} variant="ghost" size="sm">
              <Download className="h-3.5 w-3.5" /> Export
            </Button>
            {selectedId ? (
              <button
                type="button"
                onClick={() => togglePin(draft)}
                className="inline-flex items-center gap-1 text-[11px] text-paper/40 hover:text-lime"
              >
                {draft.pinned ? <PinOff className="h-3 w-3" /> : <Pin className="h-3 w-3" />}
                {draft.pinned ? "Unpin" : "Pin"}
              </button>
            ) : null}
            <Link
              href={`/app/practice?subject=${encodeURIComponent(draft.subject)}&chapter=${encodeURIComponent(draft.chapter)}`}
              className="inline-flex items-center gap-1 text-[11px] text-paper/40 hover:text-lime"
            >
              Practice this <ArrowRight className="h-3 w-3" />
            </Link>
            {selectedId ? (
              <button
                type="button"
                onClick={() => {
                  deleteNote(selectedId);
                  blank();
                }}
                className="ml-auto inline-flex items-center gap-1 text-[11px] text-paper/30 hover:text-paper"
              >
                <Trash2 className="h-3 w-3" /> Delete
              </button>
            ) : null}
          </div>

          {ai ? (
            <div className="mt-4 rounded-2xl border border-lime/25 bg-lime/5 p-4">
              <div className="flex items-center justify-between gap-2">
                <p className="mono-label flex items-center gap-1.5 text-lime">
                  <ListChecks className="h-3 w-3" /> AI {ai.label}
                </p>
                <button
                  type="button"
                  onClick={() => setDraft({ ...draft, body: `${draft.body}\n\n---\n${ai.text}` })}
                  className="text-[10px] font-medium text-lime hover:underline"
                >
                  Append to note
                </button>
              </div>
              <p className="mt-2 whitespace-pre-wrap text-xs leading-relaxed text-paper/70">{ai.text}</p>
            </div>
          ) : null}

          {reviewing && activeCard ? (
            <div className="mt-4 rounded-2xl border border-line bg-ink p-4">
              <div className="flex items-center justify-between gap-2">
                <p className="mono-label text-paper/35">
                  Flashcard {cardIndex + 1} / {activeCards.length}
                </p>
                <button
                  type="button"
                  onClick={() => setReviewing(false)}
                  className="text-[10px] text-paper/35 hover:text-paper"
                >
                  Close
                </button>
              </div>

              <button
                type="button"
                onClick={() => setCardFlipped((current) => !current)}
                className="mt-3 flex min-h-36 w-full flex-col items-center justify-center rounded-2xl border border-line bg-ink-2 px-5 py-6 text-center transition hover:border-lime/50"
              >
                <span className="mono-label text-lime/60">{cardFlipped ? "Answer" : "Question"}</span>
                <span className="mt-2 text-sm font-medium leading-relaxed text-paper/80">
                  {cardFlipped ? activeCard.back : activeCard.front}
                </span>
                <span className="mt-3 text-[10px] text-paper/25">
                  {cardFlipped ? "Tap to hide" : "Tap to reveal"}
                </span>
              </button>

              <div className="mt-3 flex items-center justify-between gap-2">
                <Button
                  onClick={() => {
                    setCardIndex((current) => Math.max(0, current - 1));
                    setCardFlipped(false);
                  }}
                  disabled={cardIndex === 0}
                  variant="outline"
                  size="sm"
                >
                  Previous
                </Button>
                <Button
                  onClick={() => {
                    setCardIndex((current) => Math.min(activeCards.length - 1, current + 1));
                    setCardFlipped(false);
                  }}
                  disabled={cardIndex >= activeCards.length - 1}
                  size="sm"
                >
                  Next card <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          ) : null}

          <p className="mt-4 border-t border-line pt-3 text-[10px] text-paper/25">
            Saved locally on {mounted ? dateKey() : ""}. Export everything from Analytics.{" "}
            <FileText className="inline h-3 w-3" />
          </p>
        </section>
      </div>
    </div>
  );
}
