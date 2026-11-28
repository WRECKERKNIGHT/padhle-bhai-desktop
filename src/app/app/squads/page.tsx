"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  Check,
  Clock,
  Copy,
  ExternalLink,
  Link2,
  Loader2,
  FileText,
  LogOut,
  MessageSquare,
  NotebookPen,
  Pause,
  Play,
  Plus,
  ShieldCheck,
  Target,
  Trash2,
  Users,
  Video,
} from "lucide-react";
import { MemeSticker } from "@/components/brand/meme-stickers";
import { Button, ButtonLink } from "@/components/ui/button";
import { addaInviteLink, createAddaRoom, joinAddaRoom, makeAddaCode, normalizeAddaCode } from "@/lib/adda";
import { pickLine } from "@/lib/memes";
import { isRealtimeChatReady } from "@/lib/squad-chat";
import { useStore } from "@/lib/store";
import { useMounted } from "@/lib/use-mounted";
import { cn, dateKey } from "@/lib/utils";

export default function SquadsPage() {
  const mounted = useMounted();
  const squad = useStore((state) => state.squad);
  const createSquad = useStore((state) => state.createSquad);
  const joinSquad = useStore((state) => state.joinSquad);
  const addSquadMember = useStore((state) => state.addSquadMember);
  const removeSquadMember = useStore((state) => state.removeSquadMember);
  const toggleSquadCheckIn = useStore((state) => state.toggleSquadCheckIn);
  const updateSquadIntent = useStore((state) => state.updateSquadIntent);
  const updateSquadSession = useStore((state) => state.updateSquadSession);
  const startSquadSession = useStore((state) => state.startSquadSession);
  const endSquadSession = useStore((state) => state.endSquadSession);
  const leaveSquad = useStore((state) => state.leaveSquad);

  const [squadName, setSquadName] = useState("The 3AM Club");
  const [memberName, setMemberName] = useState("You");
  const [joinCode, setJoinCode] = useState("");
  const [intent, setIntent] = useState("Ek chapter. Phone door. No deadline drama.");
  const [sessionMinutes, setSessionMinutes] = useState(50);
  const [now, setNow] = useState(0);
  const [newMember, setNewMember] = useState("");
  const [copied, setCopied] = useState(false);
  const [callCopied, setCallCopied] = useState(false);
  const [callOpen, setCallOpen] = useState(false);
  const [inviteCopied, setInviteCopied] = useState(false);
  const [addaBusy, setAddaBusy] = useState(false);
  const [addaNotice, setAddaNotice] = useState<{ text: string; ok: boolean } | null>(null);
  const roomIntentRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!squad?.sessionStartedAt) return;
    const kickoff = window.setTimeout(() => setNow(Date.now()), 0);
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => {
      window.clearTimeout(kickoff);
      window.clearInterval(timer);
    };
  }, [squad?.sessionStartedAt]);

  useEffect(() => {
    if (!mounted) return;
    const kickoff = window.setTimeout(() => {
      const fromLink = new URLSearchParams(window.location.search).get("code");
      if (fromLink) setJoinCode(normalizeAddaCode(fromLink));
    }, 0);
    return () => window.clearTimeout(kickoff);
  }, [mounted]);

  function addaError(error: unknown) {
    return error instanceof Error ? error.message : "ADDA abhi connect nahi hua.";
  }

  function notify(text: string, ok: boolean) {
    setAddaNotice({ text, ok });
    window.setTimeout(() => setAddaNotice(null), 3000);
  }

  async function createRoom() {
    setAddaBusy(true);
    setAddaNotice(null);
    try {
      if (!(await isRealtimeChatReady())) throw new Error("Live invite code ke liye pehle account sync karo.");
      const code = makeAddaCode();
      await createAddaRoom({ code, name: squadName, memberName, intent, goal: 3, sessionMinutes });
      createSquad({ name: squadName, memberName, intent, sessionMinutes, code });
      setJoinCode("");
      await navigator.clipboard?.writeText(addaInviteLink(code));
      notify(`ADDA ready. Code ${code} aur invite link copy ho gaya.`, true);
    } catch (error) {
      notify(addaError(error), false);
    } finally {
      setAddaBusy(false);
    }
  }

  async function joinRoom() {
    const cleanCode = normalizeAddaCode(joinCode);
    if (!cleanCode) return;
    setAddaBusy(true);
    setAddaNotice(null);
    try {
      if (!(await isRealtimeChatReady())) throw new Error("Live invite code ke liye pehle account sync karo.");
      const room = await joinAddaRoom(cleanCode, memberName);
      joinSquad({
        code: room.code,
        memberName,
        details: {
          name: room.name,
          intent: room.intent,
          goal: room.goal,
          sessionMinutes: room.sessionMinutes,
        },
      });
      setJoinCode("");
      notify(`${room.name} mein join ho gaya.`, true);
    } catch (error) {
      notify(addaError(error), false);
    } finally {
      setAddaBusy(false);
    }
  }

  async function copyInvite() {
    if (!squad) return;
    try {
      await navigator.clipboard?.writeText(addaInviteLink(squad.code));
      setInviteCopied(true);
      window.setTimeout(() => setInviteCopied(false), 1600);
    } catch {
      notify("Invite link copy nahi hua. Code manually bhej do.", false);
    }
  }

  if (!mounted) {
    return (
      <div className="mx-auto max-w-3xl animate-pulse">
        <div className="h-3 w-24 rounded-full bg-paper/10" />
        <div className="mt-4 h-10 w-80 rounded-2xl bg-paper/10" />
        <div className="mt-8 h-56 rounded-[1.5rem] bg-paper/5" />
      </div>
    );
  }

  if (!squad) {
    return (
      <div className="mx-auto max-w-3xl">
        <p className="mono-label text-lime">ADDA</p>
        <h1 className="display mt-2 text-4xl sm:text-5xl">
          Four people. <span className="serif italic text-paper/50">Same night.</span>
        </h1>
        <p className="mt-3 max-w-xl text-sm leading-relaxed text-paper/50">
          A private room for whatever you are studying tonight. Notes, lectures, PYQs or a silent grind — no
          leaderboard, no ranks, no public scores. Just a shared check-in and a code for three people you trust.
        </p>

        <div className="mt-8 grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
          <section className="ink-card p-5 sm:p-6">
            <p className="mono-label text-paper/35">Start an ADDA</p>

            <label className="mt-4 block">
              <span className="text-xs text-paper/45">ADDA name</span>
              <input
                value={squadName}
                onChange={(event) => setSquadName(event.target.value.slice(0, 32))}
                className="mt-1.5 h-11 w-full rounded-2xl border border-line bg-ink px-4 text-sm text-paper outline-none transition focus:border-lime"
              />
            </label>

            <label className="mt-4 block">
              <span className="text-xs text-paper/45">Your name in the ADDA</span>
              <input
                value={memberName}
                onChange={(event) => setMemberName(event.target.value.slice(0, 24))}
                placeholder="e.g. Aarav"
                className="mt-1.5 h-11 w-full rounded-2xl border border-line bg-ink px-4 text-sm text-paper outline-none transition focus:border-lime"
              />
            </label>

            <label className="mt-4 block">
              <span className="text-xs text-paper/45">Aaj ka scene</span>
              <input
                value={intent}
                onChange={(event) => setIntent(event.target.value.slice(0, 80))}
                placeholder="e.g. Rotational motion + 10 PYQs"
                className="mt-1.5 h-11 w-full rounded-2xl border border-line bg-ink px-4 text-sm text-paper outline-none transition focus:border-lime"
              />
            </label>

            <div className="mt-4">
              <span className="text-xs text-paper/45">Room timer</span>
              <div className="mt-2 flex flex-wrap gap-2">
                {[25, 50, 75, 90].map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setSessionMinutes(item)}
                    className={cn(
                      "rounded-full border px-3.5 py-1.5 text-xs transition",
                      sessionMinutes === item ? "border-lime bg-lime text-ink" : "border-line text-paper/55",
                    )}
                    aria-pressed={sessionMinutes === item}
                  >
                    {item} min
                  </button>
                ))}
              </div>
            </div>

            {addaNotice ? (
              <div
                className={cn(
                  "mt-4 rounded-xl border px-3 py-2 text-[11px]",
                  addaNotice.ok
                    ? "border-lime/30 bg-lime/10 text-lime"
                    : "border-tangerine/30 bg-tangerine/10 text-tangerine",
                )}
                role="status"
              >
                {addaNotice.text}
              </div>
            ) : null}

            <Button onClick={() => void createRoom()} size="md" className="mt-5 w-full sm:w-auto" disabled={addaBusy}>
              {addaBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Users className="h-4 w-4" />}
              {addaBusy ? "Ban raha hai..." : "Create the ADDA"}
            </Button>
            <p className="mt-3 text-[11px] text-paper/30">
              Code cloud pe save hota hai, isliye invite link doosre device pe bhi khulta hai. Check-ins local rehte
              hain; chat Bhai Chat mein hai.
            </p>

            <div className="mt-5 border-t border-line pt-5">
              <p className="mono-label text-paper/35">Join with an invite code</p>
              <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                <input
                  value={joinCode}
                  onChange={(event) => setJoinCode(normalizeAddaCode(event.target.value).slice(0, 16))}
                  placeholder="MITTAR-XXXX"
                  className="h-11 min-w-0 flex-1 rounded-2xl border border-line bg-ink px-4 font-mono text-sm tracking-wider text-paper outline-none transition placeholder:text-paper/20 focus:border-lime"
                />
                <Button
                  onClick={() => void joinRoom()}
                  disabled={!joinCode.trim() || addaBusy}
                  variant="outline"
                  size="md"
                >
                  {addaBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowRight className="h-4 w-4" />}
                  Join the ADDA
                </Button>
              </div>
              <p className="mt-3 text-[11px] leading-relaxed text-paper/30">
                Invite link se aaye ho to code khud bhar jayega. Code same room ka naam, intent aur video link laata
                hai; check-ins local rehte hain.
              </p>
            </div>
          </section>

          <aside className="space-y-4">
            <div className="relative overflow-hidden rounded-[1.5rem] border border-line bg-ink-2 p-5">
              <MemeSticker art="squad" tone="lime" rotate={-4} className="h-16 w-16" />
              <p className="mt-4 text-sm font-medium text-paper/75">{pickLine("squad", 0.1)}</p>
              <p className="mt-2 text-xs leading-relaxed text-paper/35">
                Four is the cap on purpose. Enough to be useful, small enough that nobody can hide.
              </p>
            </div>
            <div className="rounded-[1.5rem] border border-line p-5 text-xs leading-relaxed text-paper/40">
              <p className="mono-label text-paper/30">What this is not</p>
              <ul className="mt-3 space-y-1.5">
                <li>· Not a leaderboard</li>
                <li>· Not a rank or XP comparison</li>
                <li>· Not public by default</li>
              </ul>
            </div>
          </aside>
        </div>
      </div>
    );
  }

  const today = dateKey();
  const checkedIn = squad.members.filter((member) => member.lastCheckIn === today).length;
  const allIn = checkedIn === squad.members.length;
  const progress = Math.round((checkedIn / Math.max(squad.members.length, 1)) * 100);
  const callRoom = `PADHLE-MITTAR-ADDA-${squad.code.replace(/[^a-zA-Z0-9]/g, "-")}`;
  const callUrl = `https://meet.jit.si/${callRoom}`;
  const sessionStarted = squad.sessionStartedAt ? new Date(squad.sessionStartedAt).getTime() : null;
  const sessionMs = (squad.sessionMinutes ?? 50) * 60_000;
  const remainingMs = sessionStarted
    ? Math.max(0, sessionStarted + sessionMs - (now || sessionStarted))
    : sessionMs;
  const remainingLabel = `${String(Math.floor(remainingMs / 60_000)).padStart(2, "0")}:${String(
    Math.floor((remainingMs % 60_000) / 1000),
  ).padStart(2, "0")}`;

  function copyCode() {
    if (!squad) return;
    navigator.clipboard?.writeText(squad.code);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  }

  function copyCallLink() {
    navigator.clipboard?.writeText(callUrl);
    setCallCopied(true);
    window.setTimeout(() => setCallCopied(false), 1600);
  }

  function addMember() {
    if (!newMember.trim()) return;
    addSquadMember(newMember);
    setNewMember("");
  }

  return (
    <div className="mx-auto max-w-3xl">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mono-label text-lime">ADDA</p>
          <h1 className="display mt-2 text-4xl sm:text-5xl">{squad.name}</h1>
          <p className="mt-2 text-sm text-paper/45">
            {squad.members.length}/4 people · {squad.intent || "open study room"} · no ranks
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={copyCode}
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-line px-3 text-[11px] font-medium text-paper/55 transition hover:border-lime hover:text-lime"
          >
            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? "Copied" : squad.code}
          </button>
          <button
            type="button"
            onClick={() => void copyInvite()}
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-line px-3 text-[11px] font-medium text-paper/55 transition hover:border-lime hover:text-lime"
          >
            {inviteCopied ? <Check className="h-3.5 w-3.5" /> : <Link2 className="h-3.5 w-3.5" />}
            {inviteCopied ? "Link copied" : "Invite link"}
          </button>
          <button
            type="button"
            onClick={() => {
              if (window.confirm("Leave this ADDA? Your local check-ins go with it.")) {
                leaveSquad();
                setCallOpen(false);
              }
            }}
            className="grid h-9 w-9 place-items-center rounded-full border border-line text-paper/40 transition hover:border-lime hover:text-lime"
            aria-label="Leave ADDA"
          >
            <LogOut className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {addaNotice ? (
        <div
          className={cn(
            "mt-4 rounded-xl border px-3 py-2 text-[11px]",
            addaNotice.ok
              ? "border-lime/30 bg-lime/10 text-lime"
              : "border-tangerine/30 bg-tangerine/10 text-tangerine",
          )}
          role="status"
        >
          {addaNotice.text}
        </div>
      ) : null}

      <section className="ink-card mt-4 overflow-hidden p-5 sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="mono-label text-lime">ADDA video room</p>
            <p className="mt-1 text-sm font-semibold">Study together, camera optional.</p>
            <p className="mt-1 text-[11px] text-paper/35">
              Same private room for this ADDA. Share the room link with your members. No recording, no public
              listing.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={copyCallLink}
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-line px-3 text-[11px] font-medium text-paper/55 transition hover:border-lime hover:text-lime"
            >
              {callCopied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {callCopied ? "Copied" : "Copy room link"}
            </button>
            <button
              type="button"
              onClick={() => setCallOpen((current) => !current)}
              className={cn(
                "inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-[11px] font-semibold transition",
                callOpen ? "bg-paper/10 text-paper" : "bg-lime text-ink hover:brightness-105",
              )}
            >
              <Video className="h-3.5 w-3.5" />
              {callOpen ? "Close room" : "Start call"}
            </button>
            <a
              href={callUrl}
              target="_blank"
              rel="noreferrer"
              className="grid h-9 w-9 place-items-center rounded-full border border-line text-paper/45 transition hover:border-lime hover:text-lime"
              aria-label="Open ADDA video room in a new tab"
            >
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>

        {callOpen ? (
          <div className="mt-4 overflow-hidden rounded-2xl border border-line bg-ink">
            <iframe
              src={callUrl}
              title={`${squad.name} ADDA video room`}
              allow="camera; microphone; fullscreen; display-capture; autoplay"
              className="h-[420px] w-full"
            />
          </div>
        ) : (
          <p className="mt-3 rounded-xl border border-line bg-ink px-3 py-2 text-[10px] text-paper/30">
            Camera and mic only start after you press Start call and allow access. Jitsi opens the room; the
            first person becomes moderator.
          </p>
        )}
      </section>

      <section className="mt-6 ink-card p-5 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="mono-label flex items-center gap-1.5 text-lime">
              <Clock className="h-3.5 w-3.5" /> Study timer
            </p>
            <p className="mt-2 font-mono text-4xl tabular-nums text-paper/85">{remainingLabel}</p>
            <p className="mt-1 text-[11px] text-paper/35">
              {sessionStarted
                ? remainingMs > 0
                  ? `Room is in session for ${squad.sessionMinutes ?? 50} minutes. Work, don't perform.`
                  : "Time up. Wrap the thought, then close the room."
                : "Start a shared timer when everyone is in. Silent study counts."}
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            {sessionStarted ? (
              <Button onClick={endSquadSession} variant="outline" size="md">
                <Pause className="h-4 w-4" /> End session
              </Button>
            ) : (
              <Button
                onClick={() => {
                  startSquadSession();
                  setNow(Date.now());
                }}
                size="md"
              >
                <Play className="h-4 w-4" /> Start {squad.sessionMinutes ?? 50} min
              </Button>
            )}
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-line pt-4">
          <span className="text-[11px] text-paper/35">Session length</span>
          {[25, 45, 60, 90].map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => updateSquadSession(item)}
              className={cn(
                "rounded-full border px-3 py-1 text-[11px] transition",
                (squad.sessionMinutes ?? 50) === item
                  ? "border-lime bg-lime text-ink"
                  : "border-line text-paper/50",
              )}
              aria-pressed={(squad.sessionMinutes ?? 50) === item}
            >
              {item} min
            </button>
          ))}
        </div>
      </section>

      <section className="mt-6 ink-card p-5 sm:p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Target className="h-4 w-4 text-lime" />
            <p className="text-sm font-semibold">Today's check-in</p>
          </div>
          <span className="rounded-full border border-line px-3 py-1 text-[11px] text-paper/50">
            {checkedIn}/{squad.members.length} in
          </span>
        </div>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-paper/10">
          <div className="h-full rounded-full bg-lime transition-all duration-500" style={{ width: `${progress}%` }} />
        </div>
        <p className="mt-2 text-xs text-paper/40">
          {allIn
            ? "Sab aa gaye. Aaj ka ADDA hisaab clear."
            : `${squad.members.length - checkedIn} logon ka intezaar hai. Nudge kar, rank nahi — bas yaad dila.`}
        </p>

        <ul className="mt-5 space-y-2">
          {squad.members.map((member) => {
            const inToday = member.lastCheckIn === today;
            return (
              <li
                key={member.id}
                className={cn(
                  "flex items-center gap-3 rounded-2xl border px-3 py-2.5",
                  inToday ? "border-lime/40 bg-lime/5" : "border-line bg-ink",
                )}
              >
                <button
                  type="button"
                  onClick={() => toggleSquadCheckIn(member.id)}
                  aria-pressed={inToday}
                  aria-label={`Mark ${member.name} as ${inToday ? "not checked in" : "checked in"}`}
                  className={cn(
                    "grid h-7 w-7 shrink-0 place-items-center rounded-full border-2 transition",
                    inToday ? "border-lime bg-lime text-ink" : "border-paper/25 text-transparent hover:border-lime/60",
                  )}
                >
                  <Check className="h-4 w-4" strokeWidth={3} />
                </button>
                <span
                  className={cn(
                    "grid h-8 w-8 shrink-0 place-items-center rounded-full text-xs font-bold",
                    member.id === "me" ? "bg-lime text-ink" : "bg-paper/10 text-paper/60",
                  )}
                >
                  {member.name.slice(0, 1).toUpperCase()}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium text-paper/80">
                    {member.name}
                    {member.id === "me" ? <span className="ml-1.5 text-[10px] text-lime">you</span> : null}
                  </span>
                  <span className="block text-[10px] text-paper/35">
                    {inToday ? "checked in today" : member.lastCheckIn ? "last seen earlier" : "not checked in yet"}
                  </span>
                </span>
                {member.id !== "me" ? (
                  <button
                    type="button"
                    onClick={() => removeSquadMember(member.id)}
                    className="text-paper/25 transition hover:text-paper/70"
                    aria-label={`Remove ${member.name}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                ) : null}
              </li>
            );
          })}
        </ul>

        {squad.members.length < 4 ? (
          <div className="mt-4 flex gap-2">
            <input
              value={newMember}
              onChange={(event) => setNewMember(event.target.value.slice(0, 24))}
              onKeyDown={(event) => {
                if (event.key === "Enter") addMember();
              }}
              placeholder="Add a friend's name"
              className="h-10 min-w-0 flex-1 rounded-full border border-line bg-ink px-4 text-xs text-paper outline-none transition focus:border-lime"
            />
            <Button onClick={addMember} disabled={!newMember.trim()} size="sm">
              <Plus className="h-3.5 w-3.5" />
              Add
            </Button>
          </div>
        ) : null}
      </section>

      <section className="mt-6 ink-card p-5 sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="mono-label flex items-center gap-1.5 text-lime">
              <MessageSquare className="h-3.5 w-3.5" /> Chat alag hai
            </p>
            <p className="mt-2 text-sm leading-relaxed text-paper/50">
              ADDA ab sirf online meeting aur shared focus timer ke liye hai. Daily chatter, doubts, snaps aur
              reactions ke liye Bhai Chat kholo.
            </p>
          </div>
          <ButtonLink href="/app/chat" variant="outline" size="sm" className="shrink-0">
            Open Bhai Chat <ArrowRight className="h-3.5 w-3.5" />
          </ButtonLink>
        </div>
      </section>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <section className="ink-card p-5">
          <p className="mono-label text-paper/35">What is the room doing?</p>
          <div className="mt-3 flex gap-2">
            <input
              key={squad.intent ?? "intent"}
              ref={roomIntentRef}
              defaultValue={squad.intent ?? ""}
              maxLength={80}
              onKeyDown={(event) => {
                if (event.key === "Enter") updateSquadIntent(roomIntentRef.current?.value ?? "");
              }}
              placeholder="e.g. Organic chemistry + 20 MCQs"
              className="h-10 min-w-0 flex-1 rounded-full border border-line bg-ink px-4 text-xs text-paper outline-none transition focus:border-lime"
            />
            <Button
              onClick={() => updateSquadIntent(roomIntentRef.current?.value ?? "")}
              size="sm"
            >
              Set
            </Button>
          </div>
          <p className="mt-3 text-[11px] leading-relaxed text-paper/35">
            One room, different syllabi. Set the vibe, not a quota. Nobody is comparing scores here.
          </p>
        </section>

        <section className="ink-card p-5">
          <div className="flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-lime" />
            <p className="text-sm font-semibold">Room tools</p>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-paper/40">
            Open whatever the room needs. The timer and check-in stay separate from the work.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <ButtonLink href="/app/notes" variant="outline" size="sm">
              <NotebookPen className="h-3.5 w-3.5" /> Notes
            </ButtonLink>
            <ButtonLink href="/app/lectures" variant="outline" size="sm">
              <Video className="h-3.5 w-3.5" /> Lectures
            </ButtonLink>
            <ButtonLink href="/app/pyqs" variant="outline" size="sm">
              <FileText className="h-3.5 w-3.5" /> PYQs
            </ButtonLink>
            <ButtonLink href="/app/practice" variant="outline" size="sm">
              <ArrowRight className="h-3.5 w-3.5" /> Practice
            </ButtonLink>
          </div>
        </section>

        <section className="ink-card p-5 sm:col-span-2">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-lime" />
            <p className="text-sm font-semibold">Private by default</p>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-paper/40">
            The invite code now lives in the cloud, so the same link opens the same ADDA on any device. Member
            names, check-ins and the timer stay local. Nothing is posted publicly and no scores are compared.
          </p>
        </section>
      </div>
    </div>
  );
}
