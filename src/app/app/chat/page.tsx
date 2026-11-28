"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  Camera,
  Hash,
  Lightbulb,
  LogIn,
  MessageCircle,
  Radio,
  Send,
  ShieldCheck,
  Sparkles,
  Timer,
  Trash2,
  Vote,
  Zap,
} from "lucide-react";
import { Button, ButtonLink } from "@/components/ui/button";
import {
  chatReactions,
  chatRooms,
  deleteChatMessage,
  isStudyChatReady,
  loadChatMessages,
  loadChatPresence,
  loadChatReactions,
  sendChatMessage,
  subscribeChatMessages,
  subscribeChatPresence,
  subscribeChatReactions,
  toggleChatReaction,
  touchChatPresence,
  type ChatKind,
  type ChatMessage,
  type ChatPresence,
  type ChatReaction,
  type ChatStatus,
} from "@/lib/study-chat";
import { signedInUserId } from "@/lib/squad-chat";
import { useStore } from "@/lib/store";
import { useMounted } from "@/lib/use-mounted";
import { cn } from "@/lib/utils";

const kindStyles: Record<ChatKind, { label: string; icon: typeof MessageCircle; className: string }> = {
  text: { label: "message", icon: MessageCircle, className: "border-line bg-ink" },
  doubt: { label: "doubt blast", icon: Lightbulb, className: "border-tangerine/40 bg-tangerine/5" },
  win: { label: "win drop", icon: Sparkles, className: "border-lime/40 bg-lime/5" },
  poll: { label: "quick poll", icon: Vote, className: "border-paper/25 bg-paper/5" },
  focus: { label: "focus bomb", icon: Timer, className: "border-lime/40 bg-lime/5" },
  snap: { label: "study snap", icon: Camera, className: "border-paper/25 bg-paper/5" },
  system: { label: "system", icon: Radio, className: "border-line bg-ink" },
};

function messageTime(at: string) {
  return new Date(at).toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });
}

export default function ChatPage() {
  const mounted = useMounted();
  const profile = useStore((state) => state.profile);
  const [roomSlug, setRoomSlug] = useState<string>(chatRooms[0].slug);
  const [checking, setChecking] = useState(true);
  const [ready, setReady] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [reactions, setReactions] = useState<ChatReaction[]>([]);
  const [presence, setPresence] = useState<ChatPresence[]>([]);
  const [draft, setDraft] = useState("");
  const [kind, setKind] = useState<ChatKind>("text");
  const [pollA, setPollA] = useState("A");
  const [pollB, setPollB] = useState("B");
  const [status, setStatus] = useState<ChatStatus>("online");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const focusTimer = useRef<number | null>(null);

  const authorName = profile?.name?.split(" ")[0] || "Bhai";
  const activeRoom = chatRooms.find((room) => room.slug === roomSlug) ?? chatRooms[0];
  const reactionMap = useMemo(() => {
    const map = new Map<string, Map<string, number>>();
    for (const reaction of reactions) {
      const byEmoji = map.get(reaction.messageId) ?? new Map<string, number>();
      byEmoji.set(reaction.emoji, (byEmoji.get(reaction.emoji) ?? 0) + 1);
      map.set(reaction.messageId, byEmoji);
    }
    return map;
  }, [reactions]);
  const myReactions = useMemo(
    () => new Set(reactions.filter((reaction) => reaction.userId === userId).map((reaction) => `${reaction.messageId}:${reaction.emoji}`)),
    [reactions, userId],
  );

  useEffect(() => {
    void Promise.resolve().then(async () => {
      if (!mounted) return;
      const chatReady = await isStudyChatReady();
      setReady(chatReady);
      setUserId(await signedInUserId());
      setChecking(false);
    });
  }, [mounted]);

  useEffect(() => {
    if (!ready) return;
    let cancelled = false;
    const unsubscribers: Array<() => void> = [];
    void Promise.resolve().then(async () => {
      setError(null);
      try {
        const [history, reactionList, presenceList] = await Promise.all([
          loadChatMessages(roomSlug),
          loadChatReactions(),
          loadChatPresence(roomSlug),
        ]);
        if (cancelled) return;
        setMessages(history);
        setReactions(reactionList);
        setPresence(presenceList);
        unsubscribers.push(
          subscribeChatMessages(roomSlug, (message) => {
            setMessages((current) =>
              current.some((item) => item.id === message.id) ? current : [...current, message].slice(-200),
            );
          }),
          subscribeChatReactions((reaction) => {
            setReactions((current) =>
              current.some((item) => item.id === reaction.id) ? current : [...current, reaction].slice(-1000),
            );
          }),
          subscribeChatPresence(roomSlug, (item) => {
            setPresence((current) => [item, ...current.filter((person) => person.userId !== item.userId)].slice(0, 40));
          }),
        );
      } catch (connectError) {
        if (!cancelled) {
          setError(
            connectError instanceof Error
              ? connectError.message
              : "Chat connect nahi hua. Supabase migration + login check karo.",
          );
        }
      }
    });
    return () => {
      cancelled = true;
      for (const unsubscribe of unsubscribers) unsubscribe();
    };
  }, [ready, roomSlug]);

  useEffect(() => {
    if (!ready) return;
    void Promise.resolve()
      .then(() => touchChatPresence({ roomSlug, authorName, status }))
      .catch(() => undefined);
    const heartbeat = window.setInterval(() => {
      void touchChatPresence({ roomSlug, authorName, status }).catch(() => undefined);
    }, 30_000);
    return () => window.clearInterval(heartbeat);
  }, [authorName, ready, roomSlug, status]);

  useEffect(() => {
    if (!ready) return;
    const refresh = window.setInterval(() => {
      void loadChatPresence(roomSlug).then(setPresence).catch(() => undefined);
      void loadChatReactions().then(setReactions).catch(() => undefined);
    }, 20_000);
    return () => window.clearInterval(refresh);
  }, [ready, roomSlug]);

  useEffect(() => {
    const list = listRef.current;
    if (list) list.scrollTop = list.scrollHeight;
  }, [messages.length]);

  useEffect(
    () => () => {
      if (focusTimer.current) window.clearTimeout(focusTimer.current);
    },
    [],
  );

  async function sendNow(override?: { body?: string; kind?: ChatKind }) {
    if (!ready) return;
    const nextKind = override?.kind ?? kind;
    const body = (override?.body ?? draft).trim();
    if (!body) return;
    setBusy(true);
    setError(null);
    try {
      const sent = await sendChatMessage({
        roomSlug,
        authorName,
        body,
        kind: nextKind,
        meta:
          nextKind === "poll"
            ? { options: [pollA.trim() || "A", pollB.trim() || "B"] }
            : nextKind === "focus"
              ? { minutes: 25 }
              : {},
        expiresAt: nextKind === "snap" ? new Date(Date.now() + 86_400_000).toISOString() : null,
      });
      setMessages((current) =>
        current.some((item) => item.id === sent.id) ? current : [...current, sent].slice(-200),
      );
      setDraft("");
      setKind("text");
    } catch (sendError) {
      setError(sendError instanceof Error ? sendError.message : "Message bhejna fail ho gaya.");
    } finally {
      setBusy(false);
    }
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void sendNow();
  }

  function quickAction(nextKind: ChatKind) {
    setError(null);
    if (nextKind === "focus") {
      void sendNow({ body: "25 min focus shuru. Phone door, dimaag on.", kind: "focus" });
      setStatus("focus");
      if (focusTimer.current) window.clearTimeout(focusTimer.current);
      focusTimer.current = window.setTimeout(() => setStatus("online"), 25 * 60_000);
      return;
    }
    setKind(nextKind);
    setDraft(
      nextKind === "doubt"
        ? "Doubt: "
        : nextKind === "win"
          ? "Win drop: "
          : nextKind === "snap"
            ? "Aaj ka note: "
            : "",
    );
  }

  async function react(messageId: string, emoji: string) {
    try {
      await toggleChatReaction(messageId, emoji);
      setReactions(await loadChatReactions());
    } catch (reactionError) {
      setError(reactionError instanceof Error ? reactionError.message : "Reaction fail ho gaya.");
    }
  }

  async function remove(messageId: string) {
    if (!window.confirm("Delete this message for everyone?")) return;
    try {
      await deleteChatMessage(messageId);
      setMessages((current) => current.filter((message) => message.id !== messageId));
      setReactions((current) => current.filter((reaction) => reaction.messageId !== messageId));
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : "Delete fail ho gaya.");
    }
  }

  return (
    <div className="mx-auto max-w-7xl">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mono-label flex items-center gap-1.5 text-lime">
            <MessageCircle className="h-3.5 w-3.5" /> Bhai Chat
          </p>
          <h1 className="display mt-2 text-4xl sm:text-5xl">Padhai ka group chat, minus the noise.</h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-paper/50">
            Channels, doubts, snaps, polls, reactions aur focus bombs. Adda ab sirf video meetings ke liye hai —
            daily baat yahan hoti hai. No ranks, no public profiles, no score board.
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2 rounded-full border border-line px-3 py-2 text-[10px] uppercase tracking-wider text-paper/40">
          <ShieldCheck className="h-3.5 w-3.5 text-lime" /> private by design
        </div>
      </div>

      {checking ? (
        <div className="ink-card mt-6 animate-pulse p-6">
          <div className="h-3 w-24 rounded bg-paper/10" />
          <div className="mt-4 h-64 rounded-2xl bg-paper/5" />
        </div>
      ) : !ready ? (
        <section className="ink-card mt-6 p-8 text-center">
          <LogIn className="mx-auto h-8 w-8 text-lime" />
          <h2 className="display mt-4 text-2xl">Chat start karne ke liye login karo.</h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-paper/50">
            Messages signed-in bhaiyon ke liye hi hain. Local guest mode yahan nahi hai, warna spam aur fake names
            aate.
          </p>
          <ButtonLink href="/login" className="mt-5">
            Log in <LogIn className="h-4 w-4" />
          </ButtonLink>
        </section>
      ) : (
        <>
          {error ? (
            <p className="mt-5 rounded-2xl border border-tangerine/30 bg-tangerine/5 px-4 py-3 text-xs leading-relaxed text-tangerine">
              {error} Agar chat tables naye hain to migration chala lo:{" "}
              <a
                className="underline"
                href="https://supabase.com/dashboard/project/jxnmqhhhljmbqjqpsxwh/sql/new"
                target="_blank"
                rel="noreferrer"
              >
                Supabase SQL Editor
              </a>
              .
            </p>
          ) : null}

          <div className="mt-6 grid gap-4 xl:grid-cols-[220px_minmax(0,1fr)_240px]">
            <aside className="ink-card h-fit p-3 xl:sticky xl:top-20">
              <p className="mono-label px-2 py-2 text-paper/30">Channels</p>
              <div className="flex gap-2 overflow-x-auto pb-1 xl:block xl:space-y-1 xl:overflow-visible xl:pb-0">
                {chatRooms.map((room) => {
                  const active = room.slug === roomSlug;
                  return (
                    <button
                      key={room.slug}
                      type="button"
                      onClick={() => setRoomSlug(room.slug)}
                      aria-pressed={active}
                      className={cn(
                        "flex min-w-[150px] items-center gap-2 rounded-xl px-3 py-2.5 text-left text-sm transition xl:min-w-0 xl:w-full",
                        active ? "bg-lime font-semibold text-ink" : "text-paper/55 hover:bg-paper/5 hover:text-paper",
                      )}
                    >
                      <Hash className="h-3.5 w-3.5" />
                      <span className="truncate">{room.label}</span>
                    </button>
                  );
                })}
              </div>
              <div className="mt-3 hidden rounded-xl border border-line bg-ink px-3 py-3 xl:block">
                <p className="text-xs font-semibold">{activeRoom.emoji} #{activeRoom.label}</p>
                <p className="mt-1 text-[10px] leading-relaxed text-paper/35">{activeRoom.hint}</p>
              </div>
            </aside>

            <section className="ink-card flex min-h-[640px] flex-col overflow-hidden">
              <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3 sm:px-5">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">
                    {activeRoom.emoji} #{activeRoom.label}
                  </p>
                  <p className="mt-0.5 flex items-center gap-1.5 text-[10px] text-paper/35">
                    <span className="h-1.5 w-1.5 rounded-full bg-lime" />{" "}
                    {presence.filter((person) => person.status === "online").length} online ·{" "}
                    {presence.filter((person) => person.status === "focus").length} focusing
                  </p>
                </div>
                <ButtonLink href="/app/adda" variant="outline" size="sm" className="shrink-0">
                  Video ADDA
                </ButtonLink>
              </div>

              <div className="flex gap-2 overflow-x-auto border-b border-line px-3 py-2 sm:px-4">
                <button
                  type="button"
                  onClick={() => quickAction("doubt")}
                  className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full border border-tangerine/30 px-3 text-[11px] text-tangerine transition hover:bg-tangerine/10"
                >
                  <Lightbulb className="h-3.5 w-3.5" /> Doubt blast
                </button>
                <button
                  type="button"
                  onClick={() => quickAction("win")}
                  className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full border border-lime/30 px-3 text-[11px] text-lime transition hover:bg-lime/10"
                >
                  <Sparkles className="h-3.5 w-3.5" /> Win drop
                </button>
                <button
                  type="button"
                  onClick={() => quickAction("focus")}
                  disabled={busy}
                  className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full border border-line px-3 text-[11px] text-paper/60 transition hover:border-lime hover:text-lime disabled:opacity-50"
                >
                  <Zap className="h-3.5 w-3.5" /> Focus bomb
                </button>
                <button
                  type="button"
                  onClick={() => quickAction("poll")}
                  className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full border border-line px-3 text-[11px] text-paper/60 transition hover:border-lime hover:text-lime"
                >
                  <Vote className="h-3.5 w-3.5" /> Poll
                </button>
                <button
                  type="button"
                  onClick={() => quickAction("snap")}
                  className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full border border-line px-3 text-[11px] text-paper/60 transition hover:border-lime hover:text-lime"
                >
                  <Camera className="h-3.5 w-3.5" /> 24h snap
                </button>
              </div>

              {kind === "poll" ? (
                <div className="flex flex-wrap gap-2 border-b border-line px-3 py-2 sm:px-4">
                  <input
                    value={pollA}
                    onChange={(event) => setPollA(event.target.value.slice(0, 24))}
                    aria-label="Poll option A"
                    className="h-9 min-w-0 flex-1 rounded-xl border border-line bg-ink px-3 text-xs text-paper outline-none focus:border-lime"
                  />
                  <input
                    value={pollB}
                    onChange={(event) => setPollB(event.target.value.slice(0, 24))}
                    aria-label="Poll option B"
                    className="h-9 min-w-0 flex-1 rounded-xl border border-line bg-ink px-3 text-xs text-paper outline-none focus:border-lime"
                  />
                </div>
              ) : null}

              <div ref={listRef} role="log" aria-live="polite" className="flex-1 space-y-3 overflow-y-auto p-3 sm:p-4">
                {messages.length === 0 ? (
                  <div className="flex h-full flex-col items-center justify-center gap-3 text-center">
                    <MessageCircle className="h-10 w-10 text-lime/60" />
                    <p className="max-w-xs text-sm leading-relaxed text-paper/45">
                      Yeh channel abhi shant hai. Pehla doubt, win ya snap tu daal.
                    </p>
                  </div>
                ) : (
                  messages.map((message) => {
                    const style = kindStyles[message.kind];
                    const KindIcon = style.icon;
                    const self = message.userId === userId;
                    const counts = reactionMap.get(message.id);
                    return (
                      <article
                        key={message.id}
                        className={cn(
                          "rounded-2xl border p-3",
                          style.className,
                          self ? "ml-4 sm:ml-10" : "mr-4 sm:mr-10",
                        )}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex min-w-0 items-center gap-2">
                            <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-paper/10 text-[10px] font-bold text-paper/70">
                              {message.authorName.slice(0, 1).toUpperCase()}
                            </span>
                            <span className="truncate text-xs font-semibold text-paper/75">
                              {message.authorName}
                              {self ? <span className="ml-1 text-lime">you</span> : null}
                            </span>
                            <span className="hidden items-center gap-1 text-[9px] uppercase tracking-wider text-paper/30 sm:inline-flex">
                              <KindIcon className="h-3 w-3" /> {style.label}
                            </span>
                          </div>
                          <div className="flex shrink-0 items-center gap-2">
                            <span className="text-[9px] text-paper/30">{messageTime(message.createdAt)}</span>
                            {self ? (
                              <button
                                type="button"
                                onClick={() => void remove(message.id)}
                                aria-label="Delete message"
                                className="text-paper/25 transition hover:text-tangerine"
                              >
                                <Trash2 className="h-3 w-3" />
                              </button>
                            ) : null}
                          </div>
                        </div>

                        <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-relaxed text-paper/80">
                          {message.body}
                        </p>

                        {message.kind === "poll" && message.meta.options?.length ? (
                          <div className="mt-3 flex flex-wrap gap-2">
                            {message.meta.options.map((option) => (
                              <span
                                key={option}
                                className="rounded-full border border-paper/20 px-3 py-1 text-[11px] text-paper/60"
                              >
                                {option}
                              </span>
                            ))}
                          </div>
                        ) : null}

                        {message.kind === "focus" ? (
                          <p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-lime/10 px-3 py-1 text-[10px] text-lime">
                            <Timer className="h-3 w-3" /> {message.meta.minutes ?? 25} min silent sprint
                          </p>
                        ) : null}

                        {message.kind === "snap" ? (
                          <p className="mt-2 text-[10px] text-paper/30">Auto-disappears after 24 hours.</p>
                        ) : null}

                        <div className="mt-3 flex flex-wrap items-center gap-1.5">
                          {chatReactions.map((emoji) => {
                            const count = counts?.get(emoji) ?? 0;
                            const active = myReactions.has(`${message.id}:${emoji}`);
                            return (
                              <button
                                key={emoji}
                                type="button"
                                onClick={() => void react(message.id, emoji)}
                                aria-pressed={active}
                                aria-label={`React ${emoji}`}
                                className={cn(
                                  "inline-flex h-7 items-center gap-1 rounded-full border px-2 text-[11px] transition",
                                  active
                                    ? "border-lime/50 bg-lime/10"
                                    : "border-line text-paper/45 hover:border-paper/40",
                                )}
                              >
                                <span>{emoji}</span>
                                {count ? <span className="text-[10px]">{count}</span> : null}
                              </button>
                            );
                          })}
                        </div>
                      </article>
                    );
                  })
                )}
              </div>

              <form onSubmit={onSubmit} className="border-t border-line p-3 sm:p-4">
                <div className="flex items-center gap-2">
                  <label htmlFor="chat-message" className="sr-only">
                    Message to #{activeRoom.label}
                  </label>
                  <input
                    id="chat-message"
                    value={draft}
                    onChange={(event) => setDraft(event.target.value.slice(0, 600))}
                    maxLength={600}
                    placeholder={
                      kind === "doubt"
                        ? "Kahan atak gaya?"
                        : kind === "win"
                          ? "Aaj kya solve kiya?"
                          : kind === "snap"
                            ? "Ek line ka note..."
                            : kind === "poll"
                              ? "Poll ka sawal likho..."
                              : `#${activeRoom.label} pe baat kar...`
                    }
                    className="h-11 min-w-0 flex-1 rounded-2xl border border-line bg-ink px-4 text-sm text-paper outline-none transition placeholder:text-paper/25 focus:border-lime"
                  />
                  <Button type="submit" disabled={busy || !draft.trim()} aria-label="Send message">
                    <Send className="h-4 w-4" />
                  </Button>
                </div>
                <p className="mt-2 text-[10px] text-paper/25">
                  Realtime Supabase · no ranks · no public profiles · snaps 24h baad apne aap chale jate hain.
                </p>
              </form>
            </section>

            <aside className="space-y-4">
              <section className="ink-card p-4">
                <p className="mono-label flex items-center gap-1.5 text-lime">
                  <Radio className="h-3.5 w-3.5" /> Nearby
                </p>
                <p className="mt-1 text-[10px] text-paper/35">Last 2 min me active</p>
                <ul className="mt-3 space-y-2">
                  {presence.length === 0 ? (
                    <li className="rounded-xl border border-line px-3 py-3 text-[11px] text-paper/30">
                      Abhi koi nahi dikha. Tu pehla ho ja.
                    </li>
                  ) : (
                    presence.slice(0, 8).map((person) => (
                      <li key={person.userId} className="flex items-center gap-2 rounded-xl border border-line px-3 py-2">
                        <span className="grid h-7 w-7 place-items-center rounded-full bg-paper/10 text-[10px] font-bold text-paper/70">
                          {person.authorName.slice(0, 1).toUpperCase()}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-xs text-paper/70">
                            {person.authorName}
                            {person.userId === userId ? " (you)" : ""}
                          </span>
                          <span
                            className={cn(
                              "block text-[9px] uppercase tracking-wider",
                              person.status === "focus" ? "text-lime" : "text-paper/30",
                            )}
                          >
                            {person.status === "focus" ? "focusing" : "online"}
                          </span>
                        </span>
                      </li>
                    ))
                  )}
                </ul>
              </section>

              <section className="ink-card p-4">
                <p className="mono-label text-paper/30">Your mode</p>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setStatus("online")}
                    aria-pressed={status === "online"}
                    className={cn(
                      "h-9 rounded-xl border text-[11px] transition",
                      status === "online" ? "border-lime bg-lime text-ink" : "border-line text-paper/50",
                    )}
                  >
                    Online
                  </button>
                  <button
                    type="button"
                    onClick={() => quickAction("focus")}
                    aria-pressed={status === "focus"}
                    className={cn(
                      "h-9 rounded-xl border text-[11px] transition",
                      status === "focus" ? "border-lime bg-lime text-ink" : "border-line text-paper/50",
                    )}
                  >
                    Focus 25
                  </button>
                </div>
                <p className="mt-3 text-[10px] leading-relaxed text-paper/30">
                  Focus mode aapko “focusing” dikhata hai, kisi ko tag ya pressure nahi karta.
                </p>
              </section>

              <section className="ink-card p-4">
                <p className="mono-label text-paper/30">Chat rules</p>
                <ul className="mt-3 space-y-2 text-[11px] leading-relaxed text-paper/40">
                  <li>· Doubt pe pehla answer, phir joke.</li>
                  <li>· Win chhoti ho to bhi daal.</li>
                  <li>· Kisi ka snap screenshot mat karna.</li>
                  <li>· No ranks. No comparison. Bas padhai.</li>
                </ul>
                <Link
                  href="/app/adda"
                  className="mt-4 inline-flex text-[11px] text-lime underline underline-offset-4"
                >
                  Meeting ke liye Adda jao
                </Link>
              </section>
            </aside>
          </div>
        </>
      )}
    </div>
  );
}
