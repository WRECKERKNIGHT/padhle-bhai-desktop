"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowRight, Check, Copy, Loader2, RotateCcw, Share2, Swords, Trophy, X } from "lucide-react";
import { Pet } from "@/components/pet/pet";
import { Button } from "@/components/ui/button";
import { MathText } from "@/components/ui/math-text";
import { PageLoader } from "@/components/ui/page-loader";
import {
  getBattleRoom,
  joinBattleRoom,
  subscribeBattleRoom,
  updateBattleRoom,
  type BattleRoom,
  type BattleStatus,
} from "@/lib/battle";
import { getSupabase } from "@/lib/supabase";
import { useStore } from "@/lib/store";
import { useMounted } from "@/lib/use-mounted";
import { cn } from "@/lib/utils";
import type { BattleQuestion } from "@/lib/types";

type Role = "host" | "guest";

type Miss = {
  question: BattleQuestion;
  chosen: number;
  answer: number;
  explanation: string;
};

export function BattleRoomView({ code }: { code: string }) {
  const mounted = useMounted();
  const searchParams = useSearchParams();
  const profile = useStore((state) => state.profile);
  const recordBattle = useStore((state) => state.recordBattle);

  const roleParam = searchParams.get("role");
  const role: Role = roleParam === "guest" ? "guest" : "host";
  const name = profile?.name ?? "Player";

  const [room, setRoom] = useState<BattleRoom | null>(null);
  const [questions, setQuestions] = useState<BattleQuestion[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [reveal, setReveal] = useState<{ answer: number; explanation: string; correct: boolean } | null>(null);
  const [score, setScore] = useState(0);
  const [misses, setMisses] = useState<Miss[]>([]);
  const [copied, setCopied] = useState(false);
  const [awaiting, setAwaiting] = useState(false);
  const [rematchBusy, setRematchBusy] = useState(false);
  const joined = useRef(false);
  const recorded = useRef(false);
  const previousStatus = useRef<BattleStatus | null>(null);

  const ready = Boolean(room);

  useEffect(() => {
    let cancelled = false;
    async function boot() {
      const current = await getBattleRoom(code);
      if (cancelled) return;
      if (!current.room) {
        setError(current.error ?? "Room not found.");
        return;
      }

      let loaded = current.room;
      if (loaded.status === "waiting" && role === "guest" && !joined.current) {
        joined.current = true;
        const joinedRoom = await joinBattleRoom(code, name);
        if (cancelled) return;
        if (!joinedRoom.room) {
          setError(joinedRoom.error ?? "Could not join room.");
          return;
        }
        loaded = joinedRoom.room;
      }
      setRoom(loaded);
      setScore(role === "host" ? loaded.host_score : loaded.guest_score);
    }
    boot();
    return () => {
      cancelled = true;
    };
  }, [code, name, role]);

  useEffect(() => {
    if (!ready) return;
    const unsubscribe = subscribeBattleRoom(code, (next) => {
      setRoom(next);
      setScore(role === "host" ? next.host_score : next.guest_score);
    });
    const poll = window.setInterval(async () => {
      const result = await getBattleRoom(code);
      if ("room" in result && result.room) setRoom(result.room);
    }, 4000);
    return () => {
      unsubscribe();
      window.clearInterval(poll);
    };
  }, [code, ready, role]);

  const idsKey = room?.question_ids.join(",") ?? "";

  useEffect(() => {
    if (!idsKey) return;
    let cancelled = false;
    async function load() {
      try {
        const response = await fetch("/api/battle/questions", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ids: idsKey.split(",") }),
        });
        const payload = (await response.json()) as { questions?: BattleQuestion[] };
        if (!cancelled) setQuestions(payload.questions ?? []);
      } catch {
        if (!cancelled) setError("Could not load questions.");
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [idsKey]);

  const total = questions.length || room?.question_ids.length || 7;
  const hostScore = room?.host_score ?? 0;
  const guestScore = room?.guest_score ?? 0;
  const finished = room?.status === "finished";

  const resetLocal = useCallback(() => {
    setIndex(0);
    setSelected(null);
    setReveal(null);
    setNotice(null);
    setAwaiting(false);
    setMisses([]);
    recorded.current = false;
  }, []);

  useEffect(() => {
    if (!room) return;
    if (previousStatus.current === "finished" && room.status === "playing") {
      setScore(role === "host" ? room.host_score : room.guest_score);
      resetLocal();
    }
    previousStatus.current = room.status;
  }, [resetLocal, role, room]);

  useEffect(() => {
    if (!finished || !room || recorded.current) return;
    recorded.current = true;
    const mine = role === "host" ? room.host_score : room.guest_score;
    const theirs = role === "host" ? room.guest_score : room.host_score;
    recordBattle({
      id: `battle-${room.id}`,
      roomCode: room.code,
      role,
      subject: room.subject,
      score: mine,
      opponentScore: theirs,
      result: mine > theirs ? "win" : mine < theirs ? "loss" : "draw",
      at: new Date().toISOString(),
    });
  }, [finished, recordBattle, role, room]);

  const answer = useCallback(
    async (option: number) => {
      const question = questions[index];
      if (!question || selected !== null || !room) return;
      setSelected(option);
      setNotice(null);

      const client = getSupabase();
      const session = client ? await client.auth.getSession() : null;
      const token = session?.data.session?.access_token;
      if (!token) {
        setSelected(null);
        setNotice("Session expired. Sign in again.");
        return;
      }

      let result: { correct: boolean; answer: number; explanation: string } | null = null;
      try {
        const response = await fetch("/api/battle/answer", {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
          body: JSON.stringify({ code, id: question.id, option }),
        });
        if (!response.ok) {
          const payload = (await response.json().catch(() => ({}))) as { error?: string };
          throw new Error(payload.error ?? "Could not check answer.");
        }
        result = (await response.json()) as { correct: boolean; answer: number; explanation: string };
      } catch (answerError) {
        setSelected(null);
        setNotice(answerError instanceof Error ? answerError.message : "Answer check nahi hua. Tap again.");
        return;
      }

      setReveal(result);
      if (!result.correct) {
        setMisses((current) => [
          ...current,
          { question, chosen: option, answer: result.answer, explanation: result.explanation },
        ]);
      }
      const nextScore = score + (result.correct ? 1 : 0);
      setScore(nextScore);

      const myProgress = index + 1;
      const theirProgress = role === "host" ? room.guest_progress : room.host_progress;
      const patch =
        role === "host"
          ? {
              host_score: nextScore,
              host_progress: myProgress,
              status: theirProgress >= total ? ("finished" as const) : room.status,
            }
          : {
              guest_score: nextScore,
              guest_progress: myProgress,
              status: theirProgress >= total ? ("finished" as const) : room.status,
            };

      const updated = await updateBattleRoom(code, patch);
      if ("room" in updated && updated.room) setRoom(updated.room);
    },
    [code, index, questions, role, room, score, selected, total],
  );

  async function next() {
    const roomNow = await getBattleRoom(code);
    const latest = "room" in roomNow ? roomNow.room : room;
    if (latest) setRoom(latest);

    if (index + 1 >= total) {
      setAwaiting(true);
      const theirProgress = latest
        ? role === "host"
          ? latest.guest_progress
          : latest.host_progress
        : 0;
      if (theirProgress >= total) {
        const result = await updateBattleRoom(code, { status: "finished" });
        if ("room" in result && result.room) setRoom(result.room);
      }
      return;
    }
    setIndex(index + 1);
    setSelected(null);
    setReveal(null);
    setNotice(null);
  }

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setNotice("Copy failed. Read the code out loud.");
    }
  }

  async function share() {
    const text = `1v1 on PADHLE MITTAR. Code: ${code}. Open /app/battle and join.`;
    if (navigator.share) {
      try {
        await navigator.share({ title: "PADHLE MITTAR 1v1", text });
        return;
      } catch {
        // fall through to copy
      }
    }
    await navigator.clipboard.writeText(text).catch(() => undefined);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  }

  async function rematch() {
    if (!room || role !== "host" || rematchBusy) return;
    setRematchBusy(true);
    setNotice(null);
    try {
      const [baseSubject, ...rest] = room.subject.split(" · ");
      const focusTopic = rest.join(" · ");
      const params = new URLSearchParams({ subject: baseSubject, limit: String(total) });
      if (focusTopic) params.set("topic", focusTopic);
      const response = await fetch(`/api/battle/questions?${params.toString()}`);
      const payload = (await response.json()) as { questions?: { id: string }[] };
      const ids = (payload.questions ?? []).map((question) => question.id);
      if (ids.length < 3) {
        setNotice("Naye questions nahi mile. Thodi der baad try karo.");
        return;
      }
      const updated = await updateBattleRoom(code, {
        question_ids: ids,
        host_score: 0,
        guest_score: 0,
        host_progress: 0,
        guest_progress: 0,
        status: "playing",
      });
      if ("room" in updated && updated.room) {
        setRoom(updated.room);
        setScore(0);
        resetLocal();
      } else {
        setNotice("error" in updated ? updated.error : "Rematch nahi hua.");
      }
    } catch {
      setNotice("Rematch nahi hua. Network check karke try karo.");
    } finally {
      setRematchBusy(false);
    }
  }

  if (!mounted) return <PageLoader label="Battle room load ho raha hai" />;

  if (error) {
    return (
      <div className="mx-auto max-w-xl text-center">
        <div className="ink-card p-8">
          <X className="mx-auto h-8 w-8 text-paper/30" />
          <h1 className="display mt-3 text-3xl">Room nahi mila.</h1>
          <p className="mt-2 text-sm text-paper/45">{error}</p>
          <Link
            href={error.toLowerCase().includes("sign in") ? "/login" : "/app/battle"}
            className="mt-5 inline-flex h-11 items-center rounded-full bg-lime px-5 text-sm font-semibold text-ink"
          >
            {error.toLowerCase().includes("sign in") ? "Sign in" : "Back to lobby"}
          </Link>
        </div>
      </div>
    );
  }

  if (!room) {
    return (
      <div className="mx-auto grid max-w-xl place-items-center py-20 text-center">
        <Loader2 className="h-7 w-7 animate-spin text-lime" />
        <p className="mt-3 text-xs text-paper/35">Opening room {code}...</p>
      </div>
    );
  }

  if (finished) {
    const mine = role === "host" ? hostScore : guestScore;
    const theirs = role === "host" ? guestScore : hostScore;
    const win = mine > theirs;
    const draw = mine === theirs;
    return (
      <div className="mx-auto max-w-2xl">
        <div className="ink-card overflow-hidden p-6 text-center sm:p-10">
          <p className="mono-label text-lime">Battle over</p>
          <div className="mt-3 flex items-center justify-center gap-6">
            <Pet mood={win ? "hype" : draw ? "idle" : "sad"} color={profile?.petColor ?? "lime"} size={130} />
            <div>
              <p className="display text-6xl">
                {mine}
                <span className="text-paper/20">–</span>
                {theirs}
              </p>
              <p className="mt-2 text-sm font-semibold text-paper/65">
                {win ? "Tu jeeta. Show-off allowed." : draw ? "Tie. Nobody sleeps." : "Haar gaya. Rematch?"}
              </p>
            </div>
          </div>
          {misses.length > 0 ? (
            <div className="mt-6 rounded-2xl border border-line bg-ink p-4 text-left">
              <div className="flex items-center justify-between">
                <p className="mono-label text-paper/35">Your misses · {misses.length}</p>
                <Link href="/app/mistakes" className="text-[10px] text-lime hover:underline">
                  Open Mistake Bank
                </Link>
              </div>
              <ul className="mt-3 space-y-3">
                {misses.map((miss, missIndex) => (
                  <li key={`${miss.question.id}-${missIndex}`} className="rounded-xl border border-line px-3 py-2.5">
                    <MathText className="block text-[12px] leading-relaxed text-paper/65">
                      {miss.question.prompt}
                    </MathText>
                    <p className="mt-1.5 text-[11px]">
                      <span className="text-paper/30">Correct:</span>{" "}
                      <MathText className="text-lime">{miss.question.options[miss.answer]}</MathText>
                    </p>
                    <p className="mt-0.5 text-[11px]">
                      <span className="text-paper/30">You chose:</span>{" "}
                      <MathText>{miss.question.options[miss.chosen]}</MathText>
                    </p>
                    <MathText className="mt-1.5 block font-serif text-[11px] leading-relaxed text-paper/40">
                      {miss.explanation}
                    </MathText>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          {notice ? (
            <p className="mt-4 rounded-xl border border-paper/15 bg-paper/5 px-3 py-2 text-[11px] text-paper/60">
              {notice}
            </p>
          ) : null}

          <div className="mt-7 flex flex-wrap justify-center gap-2">
            {role === "host" ? (
              <Button onClick={rematch} disabled={rematchBusy} size="md">
                {rematchBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : <RotateCcw className="h-4 w-4" />}
                {rematchBusy ? "Setting rematch..." : "Rematch same topic"}
              </Button>
            ) : (
              <span className="inline-flex h-11 items-center rounded-full border border-line px-5 text-xs text-paper/35">
                Host rematch start kar sakta hai
              </span>
            )}
            <Link href="/app/battle" className="inline-flex h-11 items-center gap-2 rounded-full bg-lime px-5 text-sm font-semibold text-ink">
              <Swords className="h-4 w-4" /> New battle
            </Link>
            <Link href="/app/mistakes" className="inline-flex h-11 items-center gap-2 rounded-full border border-paper/25 px-5 text-sm font-semibold text-paper">
              Practice the misses <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <p className="mt-5 text-[11px] text-paper/25">Room {code} · {room.subject}</p>
        </div>
      </div>
    );
  }

  const question = questions[index];
  const myProgress = role === "host" ? room.host_progress : room.guest_progress;
  const waiting = room.status === "waiting";

  return (
    <div className="mx-auto max-w-3xl">
      <div className="flex items-center justify-between gap-3">
        <Link href="/app/battle" className="text-[11px] text-paper/35 hover:text-lime">
          ← Lobby
        </Link>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={copyCode}
            className="mono-label flex h-8 items-center gap-2 rounded-full border border-line px-3 tracking-[0.25em] text-paper/70"
          >
            {code}
            {copied ? <Check className="h-3 w-3 text-lime" /> : <Copy className="h-3 w-3" />}
          </button>
          <button type="button" onClick={share} aria-label="Share room" className="grid h-8 w-8 place-items-center rounded-full border border-line text-paper/50">
            <Share2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <section className="mt-4 grid grid-cols-3 items-center gap-2 rounded-2xl border border-line bg-ink-2 p-3">
        <div className={cn("rounded-xl px-3 py-2", role === "host" ? "bg-lime/10" : "bg-paper/5")}>
          <p className="truncate text-[10px] text-paper/35">{room.host_name}{role === "host" ? " (you)" : ""}</p>
          <p className="display text-2xl">{hostScore}</p>
          <div className="mt-1 h-1 overflow-hidden rounded-full bg-paper/10">
            <div className="h-full bg-lime" style={{ width: `${(room.host_progress / total) * 100}%` }} />
          </div>
        </div>
        <div className="text-center">
          <Swords className="mx-auto h-4 w-4 text-paper/25" />
          <p className="mt-1 text-[10px] text-paper/30">{room.subject}</p>
        </div>
        <div className={cn("rounded-xl px-3 py-2 text-right", role === "guest" ? "bg-lime/10" : "bg-paper/5")}>
          <p className="truncate text-[10px] text-paper/35">
            {room.guest_name ?? "Waiting..."}{role === "guest" ? " (you)" : ""}
          </p>
          <p className="display text-2xl">{guestScore}</p>
          <div className="mt-1 h-1 overflow-hidden rounded-full bg-paper/10">
            <div className="h-full bg-lime" style={{ width: `${(room.guest_progress / total) * 100}%` }} />
          </div>
        </div>
      </section>

      {waiting ? (
        <section className="ink-card mt-4 p-6 text-center sm:p-10">
          <Loader2 className="mx-auto h-6 w-6 animate-spin text-lime" />
          <h1 className="display mt-3 text-3xl">Code bhej. Intezaar kar.</h1>
          <p className="mt-2 text-xs text-paper/40">
            Friend opens Battle → Join a room → enters <span className="mono-label text-lime">{code}</span>.
          </p>
          <div className="mt-5 flex justify-center gap-2">
            <Button onClick={copyCode} variant="outline" size="sm">
              <Copy className="h-3.5 w-3.5" /> {copied ? "Copied" : "Copy code"}
            </Button>
            <Button onClick={share} size="sm">
              <Share2 className="h-3.5 w-3.5" /> Share
            </Button>
          </div>
        </section>
      ) : awaiting ? (
        <section className="ink-card mt-4 p-6 text-center sm:p-10">
          <Trophy className="mx-auto h-7 w-7 text-lime" />
          <h1 className="display mt-3 text-3xl">Tera kaam done.</h1>
          <p className="mt-2 text-xs text-paper/40">
            {score}/{total} correct. Ab friend ke answers ka intezaar. Result apne aap aa jayega.
          </p>
          <div className="mt-5 flex justify-center">
            <span className="mono-label rounded-full border border-line px-4 py-2 tracking-[0.3em] text-lime">
              {code}
            </span>
          </div>
        </section>
      ) : question ? (
        <section className="paper-card mt-4 p-5 sm:p-8">
          <div className="flex items-center justify-between text-[10px] text-ink/40">
            <span>Question {index + 1} of {total}</span>
            <span>{question.difficulty} · {question.topic}</span>
          </div>
          <div className="mt-2 h-1 overflow-hidden rounded-full bg-ink/10">
            <div className="h-full bg-ink transition-all" style={{ width: `${((index + (selected !== null ? 1 : 0)) / total) * 100}%` }} />
          </div>

          <MathText className="mt-5 block font-serif text-[21px] leading-[1.65] text-ink sm:text-[23px]">
            {question.prompt}
          </MathText>

          {notice ? (
            <p className="mt-3 rounded-xl border border-ink/15 bg-ink/5 px-3 py-2 text-[11px] text-ink/60">{notice}</p>
          ) : null}

          <div className="mt-5 grid gap-2">
            {question.options.map((option, optionIndex) => {
              const isAnswer = reveal?.answer === optionIndex;
              const isPicked = selected === optionIndex;
              return (
                <button
                  key={option}
                  type="button"
                  disabled={selected !== null}
                  onClick={() => answer(optionIndex)}
                  className={cn(
                    "flex items-center gap-3 rounded-2xl border px-4 py-3 text-left text-sm transition",
                    selected === null && "border-ink/15 bg-white/40 text-ink hover:border-ink/45 hover:bg-white/70",
                    reveal !== null && isAnswer && "border-ink bg-lime font-semibold text-ink",
                    reveal !== null && isPicked && !isAnswer && "border-ink/20 bg-ink/[0.04] text-ink/40 line-through",
                    reveal !== null && !isAnswer && !isPicked && "border-ink/10 opacity-40",
                    reveal === null && isPicked && "border-ink bg-ink text-paper",
                  )}
                >
                  <span className="mono-label grid h-6 w-6 shrink-0 place-items-center rounded-full border border-current text-[10px]">
                    {String.fromCharCode(65 + optionIndex)}
                  </span>
                  <MathText className="flex-1 font-serif text-[15px] leading-relaxed">{option}</MathText>
                </button>
              );
            })}
          </div>

          {selected !== null && !reveal ? (
            <div className="mt-4 flex items-center gap-2 rounded-2xl border border-ink/15 bg-ink/5 px-4 py-3 text-[11px] text-ink/50">
              <Loader2 className="h-3.5 w-3.5 animate-spin text-ink" /> Checking answer...
            </div>
          ) : reveal ? (
            <div className="mt-4 rounded-2xl border border-ink/15 bg-ink/5 px-4 py-3">
              <MathText className="block font-serif text-[13px] leading-relaxed text-ink/65">
                {reveal.explanation}
              </MathText>
              <div className="mt-2 flex items-center justify-between">
                <span className={cn("text-[11px] font-semibold", reveal.correct ? "text-ink" : "text-ink/45")}>
                  {reveal.correct ? "Sahi. +1" : "Galat. Agli baar."}
                </span>
                <Button onClick={next} size="sm">
                  {index + 1 >= total ? "Finish" : "Next"} <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          ) : (
            <p className="mt-3 text-[10px] text-ink/35">One tap. No changing answers. {myProgress} answered.</p>
          )}
        </section>
      ) : (
        <div className="mt-4 grid h-60 place-items-center rounded-3xl border border-line bg-ink-2">
          <div className="text-center">
            <Trophy className="mx-auto h-6 w-6 text-paper/25" />
            <p className="mt-2 text-xs text-paper/35">Questions loading...</p>
          </div>
        </div>
      )}
    </div>
  );
}
