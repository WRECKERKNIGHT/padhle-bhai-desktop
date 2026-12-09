"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowRight, Copy, Loader2, Swords, Target, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageLoader } from "@/components/ui/page-loader";
import { Pet } from "@/components/pet/pet";
import { createBattleRoom, makeRoomCode } from "@/lib/battle";
import { publishedQuestions } from "@/lib/question-bank";
import { syllabusSubjects } from "@/lib/syllabus";
import { useStore } from "@/lib/store";
import { cloudConfigured, getSupabase } from "@/lib/supabase";
import { useMounted } from "@/lib/use-mounted";
import { cn } from "@/lib/utils";

export default function BattleLobbyPage() {
  const mounted = useMounted();
  const router = useRouter();
  const profile = useStore((state) => state.profile);
  const battles = useStore((state) => state.battles);
  const subjects = syllabusSubjects(profile?.exam ?? "jee-main");
  const [subject, setSubject] = useState(subjects[0] ?? "Physics");
  const [topic, setTopic] = useState("");
  const [limit, setLimit] = useState(7);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState<"create" | "join" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [signedIn, setSignedIn] = useState(false);

  const topics = useMemo(() => {
    const counts = new Map<string, number>();
    publishedQuestions
      .filter((question) => question.subject === subject)
      .forEach((question) => counts.set(question.topic, (counts.get(question.topic) ?? 0) + 1));
    return [...counts.entries()]
      .filter(([, count]) => count >= 3)
      .sort((left, right) => right[1] - left[1])
      .slice(0, 40);
  }, [subject]);

  useEffect(() => {
    const supabase = getSupabase();
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => setSignedIn(Boolean(data.session)));
    const { data } = supabase.auth.onAuthStateChange((_event, session) => setSignedIn(Boolean(session)));
    return () => data.subscription.unsubscribe();
  }, []);

  const needLogin = cloudConfigured && !signedIn;

  async function create() {
    setBusy("create");
    setError(null);
    try {
      const params = new URLSearchParams({ subject, limit: String(limit) });
      if (topic) params.set("topic", topic);
      const response = await fetch(`/api/battle/questions?${params.toString()}`);
      const payload = (await response.json()) as { questions?: { id: string }[] };
      const ids = (payload.questions ?? []).map((question) => question.id);
      if (ids.length < 3) throw new Error("Is topic ke 3+ questions nahi hain. Mixed topic try karo.");

      let lastError = "Could not create room.";
      for (let attempt = 0; attempt < 3; attempt += 1) {
        const roomCode = makeRoomCode();
        const result = await createBattleRoom({
          code: roomCode,
          subject: topic ? `${subject} · ${topic}` : subject,
          hostName: profile?.name ?? "Host",
          questionIds: ids,
        });
        if (result.room) {
          router.push(`/app/battle/${result.room.code}?role=host`);
          return;
        }
        lastError = result.error;
      }
      throw new Error(lastError);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not create room.");
    } finally {
      setBusy(null);
    }
  }

  function join() {
    const clean = code.trim().toUpperCase();
    if (clean.length < 4) {
      setError("Enter the room code your friend sent.");
      return;
    }
    setError(null);
    router.push(`/app/battle/${clean}?role=guest`);
  }

  if (!mounted) return <PageLoader label="Battle lobby load ho rahi hai" />;

  return (
    <div className="mx-auto max-w-4xl">
      <p className="mono-label text-lime">1v1 Battle</p>
      <h1 className="display mt-2 text-4xl sm:text-5xl">Dost ko haraa. Syllabus se.</h1>
      <p className="mt-2 max-w-xl text-sm leading-relaxed text-paper/50">
        Same question set, same timer, two phones. Fastest correct answers win. Pick a topic if you want a
        proper chapter duel. No ranks, no public leaderboard. Just one friend and your ego.
      </p>

      {!cloudConfigured ? (
        <section className="mt-6 rounded-3xl border border-line bg-ink-2 p-5">
          <div className="flex items-center gap-2 text-lime">
            <Users className="h-4 w-4" />
            <p className="text-sm font-semibold">Cloud setup needed for real 1v1</p>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-paper/50">
            Battles use Supabase Realtime. Add <code className="text-paper/75">NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
            <code className="text-paper/75">NEXT_PUBLIC_SUPABASE_ANON_KEY</code>, set{" "}
            <code className="text-paper/75">NEXT_PUBLIC_ENABLE_CLOUD_SYNC=1</code>, then run the battle section of{" "}
            <code className="text-paper/75">supabase/schema.sql</code>.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link href="/app/adda" className="rounded-full border border-line px-3 py-1.5 text-[11px] text-paper/50">
              ADDA practice works offline
            </Link>
            <Link href="/app/account" className="rounded-full border border-line px-3 py-1.5 text-[11px] text-paper/50">
              Account & sync
            </Link>
          </div>
        </section>
      ) : null}

      {needLogin ? (
        <section className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-lime/25 bg-lime/[0.05] p-5">
          <div>
            <p className="text-sm font-semibold">1v1 ke liye sign in karo.</p>
            <p className="mt-1 text-xs text-paper/45">Room code aur realtime sync account ke saath secure rehta hai.</p>
          </div>
          <Link href="/login" className="inline-flex h-10 items-center gap-1.5 rounded-full bg-lime px-4 text-xs font-semibold text-ink">
            Sign in <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </section>
      ) : null}

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <section className="ink-card p-5">
          <div className="flex items-center gap-2">
            <Swords className="h-4 w-4 text-lime" />
            <h2 className="text-sm font-semibold">Host a room</h2>
          </div>
          <p className="mt-1 text-[11px] text-paper/35">Pick a subject and topic, create a code, send it to one friend.</p>
          <div className="mt-4 flex flex-wrap gap-1.5">
            {subjects.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => {
                  setSubject(item);
                  setTopic("");
                }}
                className={cn(
                  "rounded-full border px-2.5 py-1 text-[10px] transition",
                  subject === item ? "border-lime bg-lime text-ink" : "border-line text-paper/45",
                )}
              >
                {item}
              </button>
            ))}
          </div>

          <label className="mt-4 block">
            <span className="mono-label flex items-center gap-1.5 text-paper/30">
              <Target className="h-3 w-3" /> Focus topic
            </span>
            <select
              value={topic}
              onChange={(event) => setTopic(event.target.value)}
              className="mt-2 h-10 w-full rounded-xl border border-line bg-ink px-3 text-xs text-paper/70 outline-none focus:border-lime"
            >
              <option value="" className="bg-ink">
                Mixed {subject}
              </option>
              {topics.map(([name, count]) => (
                <option key={name} value={name} className="bg-ink">
                  {name} · {count}Q
                </option>
              ))}
            </select>
          </label>

          <div className="mt-3 flex items-center justify-between gap-2">
            <span className="mono-label text-paper/30">Questions</span>
            <div className="flex gap-1.5">
              {[5, 7, 10].map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setLimit(value)}
                  className={cn(
                    "grid h-8 w-9 place-items-center rounded-lg border text-[11px] font-semibold transition",
                    limit === value ? "border-lime bg-lime text-ink" : "border-line text-paper/40",
                  )}
                >
                  {value}
                </button>
              ))}
            </div>
          </div>

          <Button onClick={create} disabled={!cloudConfigured || needLogin || busy !== null} className="mt-4 w-full" size="md">
            {busy === "create" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Swords className="h-4 w-4" />}
            {busy === "create" ? "Creating..." : topic ? "Create topic duel" : "Create 1v1 room"}
          </Button>
        </section>

        <section className="ink-card p-5">
          <div className="flex items-center gap-2">
            <Copy className="h-4 w-4 text-lime" />
            <h2 className="text-sm font-semibold">Join a room</h2>
          </div>
          <p className="mt-1 text-[11px] text-paper/35">Got a six-letter code? Enter it here.</p>
          <input
            value={code}
            onChange={(event) => setCode(event.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6))}
            placeholder="ABC123"
            className="mono-label mt-4 h-14 w-full rounded-2xl border border-line bg-ink px-4 text-center text-2xl tracking-[0.4em] outline-none focus:border-lime"
          />
          <Button onClick={join} disabled={!cloudConfigured || needLogin} variant="outline" className="mt-3 w-full" size="md">
            Join battle <ArrowRight className="h-4 w-4" />
          </Button>
        </section>
      </div>

      {error ? (
        <p className="mt-3 rounded-xl border border-paper/15 bg-paper/5 px-3 py-2 text-xs text-paper/60">{error}</p>
      ) : null}

      <div className="mt-6 grid gap-4 md:grid-cols-[1fr_260px]">
        <section className="ink-card p-5">
          <p className="mono-label text-paper/35">Your battle history</p>
          {battles.length === 0 ? (
            <p className="mt-3 text-xs text-paper/30">No battles yet. Send a code to someone who talks too much.</p>
          ) : (
            <ul className="mt-3 divide-y divide-line">
              {battles.slice(0, 8).map((battle) => (
                <li key={battle.id} className="flex items-center justify-between gap-3 py-2 text-[11px]">
                  <span className="truncate text-paper/55">
                    {battle.subject} · vs {battle.role === "host" ? "guest" : "host"}
                  </span>
                  <span className="shrink-0 text-paper/30">
                    {battle.score}–{battle.opponentScore ?? "?"} · {battle.result}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
        <div className="ink-card grid place-items-center p-4">
          <Pet mood="hype" color={profile?.petColor ?? "lime"} size={120} name={profile?.petName ?? "Bhai"} />
          <p className="mt-1 text-center text-[11px] text-paper/35">
            {battles.filter((battle) => battle.result === "win").length} wins. The pet keeps count.
          </p>
        </div>
      </div>
    </div>
  );
}
