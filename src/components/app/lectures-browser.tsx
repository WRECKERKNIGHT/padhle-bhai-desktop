"use client";

import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  BookOpen,
  Check,
  ExternalLink,
  Loader2,
  Lock,
  Maximize2,
  Minimize2,
  Play,
  Save,
  Search,
  Sparkles,
  Video,
} from "lucide-react";
import Link from "next/link";
import { LectureFocus } from "@/components/app/lecture-focus";
import { Button } from "@/components/ui/button";
import { syllabusSubjects } from "@/lib/syllabus";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

type LectureResult = {
  videoId: string | null;
  title: string;
  channel: string;
  description: string;
  thumbnail: string | null;
  url: string;
  publishedAt: string | null;
};

type Payload = { configured: boolean; query: string; results: LectureResult[] };

export function LecturesBrowser() {
  const params = useSearchParams();
  const profile = useStore((state) => state.profile);
  const lectures = useStore((state) => state.lectures);
  const recordLecture = useStore((state) => state.recordLecture);
  const updateLectureProgress = useStore((state) => state.updateLectureProgress);
  const upsertNote = useStore((state) => state.upsertNote);

  const resumeId = params.get("resume");
  const resumeLecture = resumeId ? lectures.find((lecture) => lecture.videoId === resumeId) : undefined;
  const subjects = syllabusSubjects(profile?.exam ?? "jee-main");
  const initialSubject = params.get("subject") ?? resumeLecture?.subject ?? subjects[0] ?? "Physics";
  const [subject, setSubject] = useState(initialSubject);
  const [query, setQuery] = useState(params.get("q") ?? "");
  const [submitted, setSubmitted] = useState(params.get("q") ?? "");
  const [payload, setPayload] = useState<Payload | null>(null);
  const [selected, setSelected] = useState<LectureResult | null>(null);
  const [explain, setExplain] = useState<string | null>(null);
  const [question, setQuestion] = useState("");
  const [busy, setBusy] = useState(false);
  const [lockOpen, setLockOpen] = useState(false);
  const [currentTime, setCurrentTime] = useState(resumeLecture?.watchedSec ?? 0);
  const [startSec, setStartSec] = useState(resumeLecture?.watchedSec ?? 0);
  const [noteText, setNoteText] = useState("");
  const [noteSaved, setNoteSaved] = useState<string | null>(null);
  const [playerOrigin] = useState(() =>
    typeof window === "undefined" ? "" : window.location.origin,
  );
  const playerRef = useRef<HTMLIFrameElement>(null);
  const playerShellRef = useRef<HTMLElement>(null);
  const lastProgressSave = useRef(0);
  const resumeRef = useRef(resumeLecture);
  const resumeSelection = useRef(Boolean(resumeLecture));
  const [playerFullscreen, setPlayerFullscreen] = useState(false);

  useEffect(() => {
    function onPlayerMessage(event: MessageEvent) {
      if (!event.origin.includes("youtube")) return;
      try {
        const data = JSON.parse(event.data as string) as {
          info?: { currentTime?: number };
        };
        if (typeof data.info?.currentTime === "number") {
          setCurrentTime(data.info.currentTime);
        }
      } catch {
        return;
      }
    }
    window.addEventListener("message", onPlayerMessage);
    return () => window.removeEventListener("message", onPlayerMessage);
  }, []);

  useEffect(() => {
    function onFullscreenChange() {
      setPlayerFullscreen(document.fullscreenElement === playerShellRef.current);
    }
    document.addEventListener("fullscreenchange", onFullscreenChange);
    return () => document.removeEventListener("fullscreenchange", onFullscreenChange);
  }, []);

  useEffect(() => {
    if (!selected?.videoId || currentTime <= 0) return;
    if (Date.now() - lastProgressSave.current < 15_000) return;
    lastProgressSave.current = Date.now();
    const existing = lectures.find((lecture) => lecture.videoId === selected.videoId);
    updateLectureProgress({
      videoId: selected.videoId,
      title: selected.title,
      channel: selected.channel,
      subject,
      chapter: submitted || existing?.chapter,
      watchedSec: Math.max(existing?.watchedSec ?? 0, Math.floor(currentTime)),
      completed: Boolean(existing?.completed),
      updatedAt: new Date().toISOString(),
    });
  }, [currentTime, lectures, selected, subject, submitted, updateLectureProgress]);

  useEffect(() => {
    if (!selected?.videoId) return;
    const iframe = playerRef.current;
    if (!iframe) return;
    const send = (payload: unknown) => {
      iframe.contentWindow?.postMessage(JSON.stringify(payload), "*");
    };
    const listen = window.setTimeout(() => {
      send({ event: "listening", id: 1, channel: "widget" });
      send({ event: "command", func: "addEventListener", args: ["infoDelivery"] });
    }, 1200);
    const poll = window.setInterval(() => {
      send({ event: "command", func: "getCurrentTime", args: [] });
    }, 2500);
    return () => {
      window.clearTimeout(listen);
      window.clearInterval(poll);
    };
  }, [selected?.videoId]);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const response = await fetch(
          `/api/youtube?subject=${encodeURIComponent(subject)}&q=${encodeURIComponent(submitted)}`,
        );
        const data = (await response.json()) as Payload;
        if (cancelled) return;
        setPayload(data);
        const stored = resumeRef.current;
        const resumeResult = resumeSelection.current
          ? data.results.find((result) => result.videoId === resumeId) ??
            (stored
              ? {
                  videoId: stored.videoId,
                  title: stored.title,
                  channel: stored.channel,
                  description: "",
                  thumbnail: null,
                  url: `https://www.youtube.com/watch?v=${stored.videoId}`,
                  publishedAt: null,
                }
              : null)
          : null;
        const next = resumeResult ?? data.results[0] ?? null;
        const nextStart = resumeSelection.current && next?.videoId === resumeId ? (stored?.watchedSec ?? 0) : 0;
        resumeSelection.current = false;
        setSelected(next);
        setStartSec(nextStart);
        setCurrentTime(nextStart);
        setNoteText("");
        setNoteSaved(null);
      } catch {
        if (!cancelled) setPayload({ configured: false, query: submitted, results: [] });
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [resumeId, subject, submitted]);

  async function askPet(asked = "") {
    if (!selected) return;
    setBusy(true);
    setExplain(null);
    const task =
      asked.trim() ||
      `Explain what to focus on in this lecture. Give me 3 checkpoints and 1 trap.`;
    try {
      const response = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "pet",
          context: {
            name: profile?.name,
            exam: profile?.exam,
            klass: profile?.klass,
            weakSubjects: [subject],
          },
          messages: [
            {
              role: "user",
              content: `${task}\n\nLecture: "${selected.title}" by ${selected.channel}. Subject: ${subject}. Answer like a sharp tutor: concept first, then method, then hint, then the final answer only at the end.`,
            },
          ],
        }),
      });
      const data = (await response.json()) as { reply?: string };
      setExplain(data.reply ?? "No answer.");
    } catch {
      setExplain("AI unavailable right now.");
    } finally {
      setBusy(false);
    }
  }

  function markWatched() {
    if (!selected?.videoId) return;
    const existing = lectures.find((lecture) => lecture.videoId === selected.videoId);
    recordLecture({
      videoId: selected.videoId,
      title: selected.title,
      channel: selected.channel,
      subject,
      chapter: submitted || existing?.chapter,
      watchedSec: Math.max(existing?.watchedSec ?? 0, Math.floor(currentTime)),
      completed: true,
      updatedAt: new Date().toISOString(),
    });
  }

  function openStoredLecture(lecture: (typeof lectures)[number]) {
    setSubject(lecture.subject);
    setSelected({
      videoId: lecture.videoId,
      title: lecture.title,
      channel: lecture.channel,
      description: "",
      thumbnail: null,
      url: `https://www.youtube.com/watch?v=${lecture.videoId}`,
      publishedAt: null,
    });
    setStartSec(lecture.watchedSec);
    setCurrentTime(lecture.watchedSec);
    lastProgressSave.current = 0;
    setExplain(null);
  }

  async function togglePlayerFullscreen() {
    try {
      if (document.fullscreenElement === playerShellRef.current) {
        await document.exitFullscreen();
      } else {
        await playerShellRef.current?.requestFullscreen?.();
      }
    } catch {
      setPlayerFullscreen(false);
    }
  }

  const selectedWatched = selected?.videoId
    ? lectures.some((lecture) => lecture.videoId === selected.videoId && lecture.completed)
    : false;

  function formatTimestamp(seconds: number) {
    const total = Math.max(0, Math.floor(seconds));
    const hours = Math.floor(total / 3600);
    const minutes = Math.floor((total % 3600) / 60);
    const secs = total % 60;
    return hours > 0
      ? `${hours}:${String(minutes).padStart(2, "0")}:${String(secs).padStart(2, "0")}`
      : `${minutes}:${String(secs).padStart(2, "0")}`;
  }

  function saveTimestampNote() {
    if (!selected || !noteText.trim()) return;
    const stamp = formatTimestamp(currentTime);
    upsertNote({
      id: `lecture-${selected.videoId ?? "link"}-${Math.floor(currentTime)}`,
      title: `${selected.title} · ${stamp}`,
      body: `[${stamp}] ${noteText.trim()}\n\nLecture: ${selected.title}\nChannel: ${selected.channel}\nURL: ${selected.url}`,
      subject,
      chapter: submitted || selected.title,
      tags: ["lecture", selected.videoId ?? "external"],
      updatedAt: new Date().toISOString(),
      kind: "short",
      pinned: false,
    });
    setNoteSaved(stamp);
    setNoteText("");
    window.setTimeout(() => setNoteSaved(null), 2200);
  }

  return (
    <div className="mx-auto max-w-6xl">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mono-label text-lime">Lectures</p>
          <h1 className="display mt-2 text-4xl sm:text-5xl">Video dekh. Phir likh.</h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-paper/50">
            YouTube lectures inside the desk. Watch, mark it done, and the pet + planner + syllabus tracker
            update together.
          </p>
        </div>
        <Link href="/app/notes" className="inline-flex items-center gap-1.5 text-xs font-semibold text-lime">
          <BookOpen className="h-3.5 w-3.5" /> Open notes
        </Link>
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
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

      <form
        onSubmit={(event) => {
          event.preventDefault();
          setSubmitted(query.trim());
        }}
        className="mt-4 flex gap-2"
      >
        <div className="relative min-w-0 flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-paper/25" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={`Search ${subject.toLowerCase()} lectures, e.g. rotational motion one shot`}
            className="h-11 w-full rounded-full border border-line bg-ink-2 pl-10 pr-4 text-sm outline-none focus:border-lime"
          />
        </div>
        <Button type="submit" size="md">
          Search
        </Button>
      </form>

      {payload && !payload.configured ? (
        <p className="mt-3 rounded-xl border border-line bg-ink-2 px-3 py-2 text-[11px] text-paper/40">
          YouTube API key not set. Showing search links. Add <code className="text-paper/70">YOUTUBE_API_KEY</code> for inline
          embeds.
        </p>
      ) : null}

      <div className="mt-5 grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
        <section
          ref={playerShellRef}
          className={cn(
            "ink-card flex flex-col",
            playerFullscreen && "h-dvh w-screen rounded-none border-0",
          )}
        >
          {selected?.videoId ? (
            <div
              className={cn(
                "aspect-video w-full shrink-0 bg-ink",
                playerFullscreen && "aspect-auto min-h-0 flex-1",
              )}
            >
              <iframe
                key={`${selected.videoId}-${Math.floor(startSec)}`}
                ref={playerRef}
                src={`https://www.youtube-nocookie.com/embed/${selected.videoId}?enablejsapi=1${
                  startSec > 0 ? `&start=${Math.floor(startSec)}` : ""
                }${playerOrigin ? `&origin=${encodeURIComponent(playerOrigin)}` : ""}`}
                title={selected.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                className="h-full w-full"
              />
            </div>
          ) : (
            <div className="grid aspect-video place-items-center bg-ink px-6 text-center">
              <div>
                <Video className="mx-auto h-8 w-8 text-paper/25" />
                <p className="mt-2 text-xs text-paper/40">
                  {payload ? "Pick a result or add a YouTube API key to embed." : "Search a lecture."}
                </p>
              </div>
            </div>
          )}
          {selected ? (
            <div className={cn("p-4", playerFullscreen && "max-h-[42vh] overflow-y-auto")}>
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-sm font-semibold">{selected.title}</p>
                  <p className="mt-1 text-[11px] text-paper/35">
                    {selected.channel} {selected.publishedAt ? `· ${selected.publishedAt.slice(0, 10)}` : ""}
                  </p>
                </div>
                <span className="shrink-0 rounded-full border border-line px-2.5 py-1 text-[10px] text-paper/35">
                  45m lock · 0/3 switches · time left after start
                </span>
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                {selected.videoId ? (
                  <Button onClick={markWatched} disabled={selectedWatched} variant={selectedWatched ? "outline" : "primary"} size="sm">
                    <Check className="h-3.5 w-3.5" /> {selectedWatched ? "Watched" : "Mark watched"}
                  </Button>
                ) : (
                  <a
                    href={selected.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex h-9 items-center gap-1.5 rounded-full bg-lime px-4 text-xs font-semibold text-ink"
                  >
                    Open YouTube <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
                {selected.videoId ? (
                  <Button onClick={() => setLockOpen(true)} variant="outline" size="sm">
                    <Lock className="h-3.5 w-3.5" /> 45/15 lecture lock
                  </Button>
                ) : null}
                <Button onClick={() => askPet()} disabled={busy} variant="outline" size="sm">
                  <Sparkles className="h-3.5 w-3.5" /> {busy ? "Thinking..." : "Ask about this lecture"}
                </Button>
                <Button onClick={togglePlayerFullscreen} variant="outline" size="sm">
                  {playerFullscreen ? (
                    <Minimize2 className="h-3.5 w-3.5" />
                  ) : (
                    <Maximize2 className="h-3.5 w-3.5" />
                  )}
                  {playerFullscreen ? "Exit full screen" : "Full screen + controls"}
                </Button>
              </div>

              <div className="mt-2 flex gap-2">
                <input
                  value={question}
                  onChange={(event) => setQuestion(event.target.value.slice(0, 300))}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      askPet(question);
                      setQuestion("");
                    }
                  }}
                  placeholder="Poochh: is lecture ka main trap kya hai?"
                  className="h-9 min-w-0 flex-1 rounded-full border border-line bg-ink px-3 text-[11px] outline-none focus:border-lime"
                />
                <Button
                  onClick={() => {
                    askPet(question);
                    setQuestion("");
                  }}
                  disabled={busy || !question.trim()}
                  size="sm"
                >
                  Ask
                </Button>
              </div>
              <div className="mt-1.5 flex flex-wrap gap-1">
                {["5 quick revision points", "Give 3 PYQ angles", "Explain the hardest part simply"].map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => askPet(prompt)}
                    disabled={busy}
                    className="rounded-full border border-line px-2.5 py-1 text-[10px] text-paper/40 transition hover:border-lime/50 hover:text-lime disabled:opacity-40"
                  >
                    {prompt}
                  </button>
                ))}
              </div>

              <div className="mt-4 rounded-2xl border border-line bg-ink p-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="mono-label text-paper/35">Timestamped note</p>
                  <span className="rounded-full border border-line px-2 py-0.5 font-mono text-[10px] tabular-nums text-lime/80">
                    {formatTimestamp(currentTime)}
                  </span>
                </div>
                <textarea
                  value={noteText}
                  onChange={(event) => setNoteText(event.target.value.slice(0, 600))}
                  rows={2}
                  placeholder="Jo samajh aaya, ek line mein likh..."
                  className="mt-2 w-full resize-none rounded-xl border border-line bg-ink-2 px-3 py-2 text-[11px] leading-relaxed text-paper outline-none transition focus:border-lime"
                />
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <Button
                    onClick={saveTimestampNote}
                    disabled={!noteText.trim()}
                    size="sm"
                  >
                    <Save className="h-3.5 w-3.5" /> Save at {formatTimestamp(currentTime)}
                  </Button>
                  {noteSaved ? (
                    <span className="text-[10px] text-lime/80">Saved at {noteSaved}</span>
                  ) : (
                    <span className="text-[10px] text-paper/30">Goes to Notes with a lecture tag.</span>
                  )}
                </div>
              </div>

              {explain ? (
                <p className="mt-3 whitespace-pre-wrap rounded-xl border border-lime/20 bg-lime/5 px-3 py-2 text-xs leading-relaxed text-paper/65">
                  {explain}
                </p>
              ) : null}
            </div>
          ) : null}
        </section>

        <section className="space-y-4">
          <div className="ink-card p-3">
            <p className="mono-label px-1 text-paper/35">Results</p>
            {!payload ? (
              <div className="grid h-40 place-items-center">
                <Loader2 className="h-5 w-5 animate-spin text-lime" />
              </div>
            ) : payload.results.length === 0 ? (
              <p className="px-2 py-8 text-center text-xs text-paper/35">No results. Try another search.</p>
            ) : (
              <ul className="mt-2 max-h-[48vh] space-y-1 overflow-y-auto">
                {payload.results.map((result) => (
                  <li key={result.videoId ?? result.url}>
                    <button
                      type="button"
                      onClick={() => {
                        setSelected(result);
                        setExplain(null);
                        setStartSec(0);
                        setCurrentTime(0);
                        lastProgressSave.current = 0;
                        setNoteText("");
                        setNoteSaved(null);
                      }}
                      className={cn(
                        "flex w-full gap-2 rounded-xl p-2 text-left transition",
                        selected?.url === result.url ? "bg-paper/10" : "hover:bg-paper/5",
                      )}
                    >
                      <span className="grid h-10 w-14 shrink-0 place-items-center rounded-lg bg-ink text-paper/25">
                        <Play className="h-4 w-4" />
                      </span>
                      <span className="min-w-0">
                        <span className="line-clamp-2 text-[11px] font-medium text-paper/75">{result.title}</span>
                        <span className="mt-0.5 block truncate text-[10px] text-paper/30">{result.channel}</span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="ink-card p-4">
            <p className="mono-label text-paper/35">Recently watched</p>
            {lectures.length === 0 ? (
              <p className="mt-3 text-xs text-paper/30">Nothing yet. Mark a lecture watched.</p>
            ) : (
              <ul className="mt-3 space-y-1">
                {lectures.slice(0, 5).map((lecture) => {
                  const pct = lecture.completed
                    ? 100
                    : Math.min(95, Math.round((lecture.watchedSec / 2700) * 100));
                  return (
                    <li key={lecture.videoId}>
                      <button
                        type="button"
                        onClick={() => openStoredLecture(lecture)}
                        className="flex w-full items-center gap-2 rounded-xl px-1.5 py-2 text-left transition hover:bg-paper/5"
                      >
                        <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-paper/5 text-lime">
                          <Play className="h-3 w-3" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[11px] font-medium text-paper/65">{lecture.title}</span>
                          <span className="block truncate text-[10px] text-paper/30">
                            {lecture.subject} · {lecture.completed ? "completed" : `${pct}% · ${formatTimestamp(lecture.watchedSec)}`}
                          </span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </section>
      </div>

      {lockOpen && selected && selected.videoId ? (
        <LectureFocus
          lecture={{
            videoId: selected.videoId,
            title: selected.title,
            channel: selected.channel,
            subject,
            chapter: submitted || undefined,
          }}
          onClose={() => setLockOpen(false)}
        />
      ) : null}
    </div>
  );
}
