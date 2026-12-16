"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { MessageCircle, ScanLine, Send, Sparkles, Trash2, Volume2, VolumeX, X } from "lucide-react";
import { Pet } from "@/components/pet/pet";
import { prepareImage } from "@/lib/image";
import type { AskPetPayload } from "@/components/practice/ask-pet";
import { planForToday } from "@/lib/planner";
import { petAccessoryFromActivity, petMoodFromActivity } from "@/lib/pet-mood";
import { speakPet, stopPetVoice } from "@/lib/pet-voice";
import { useStore } from "@/lib/store";
import { useMounted } from "@/lib/use-mounted";
import { cn, dateKey } from "@/lib/utils";
import type { ChatMessage } from "@/lib/types";
import { MathText } from "@/components/ui/math-text";

const quickPrompts = [
  "Aaj kya karun?",
  "Plan lighter kar do",
  "Mock ke baad kya?",
  "Mujhe padhne ka mann nahi",
];

const nextChatId = (suffix = "") => `chat-${Date.now().toString(36)}${suffix}`;

type DoubtSolution = {
  academic: boolean;
  subject: string;
  concept: string;
  method: string[];
  hints: string[];
  answer: string;
  commonMistake: string;
  practice: string;
  refusal: string;
};

function formatSolution(solution: DoubtSolution) {
  if (!solution.academic) {
    return solution.refusal || "Bhai sirf academic doubts solve karta hai. Chalo, padhai par wapas.";
  }
  return [
    `Concept: ${solution.concept}`,
    "",
    "Kaise solve karein:",
    ...solution.method.map((step, index) => `${index + 1}. ${step}`),
    "",
    "Hints:",
    ...solution.hints.map((hint, index) => `Hint ${index + 1}: ${hint}`),
    "",
    `Final answer: ${solution.answer}`,
    "",
    `Trap: ${solution.commonMistake}`,
    `Try next: ${solution.practice}`,
  ].join("\n");
}



export function PetChat() {
  const mounted = useMounted();
  const pathname = usePathname();
  const profile = useStore((state) => state.profile);
  const chat = useStore((state) => state.chat);
  const addChatMessage = useStore((state) => state.addChatMessage);
  const clearChat = useStore((state) => state.clearChat);
  const streak = useStore((state) => state.streak);
  const planner = useStore((state) => state.planner);
  const mistakes = useStore((state) => state.mistakes);
  const focusSessions = useStore((state) => state.focusSessions);
  const mockResults = useStore((state) => state.mockResults);
  const petMemories = useStore((state) => state.petMemories);
  const lecturesWatched = useStore((state) => state.lectures);

  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [voiceOn, setVoiceOn] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const sendRef = useRef<(text: string) => Promise<void>>(() => Promise.resolve());


  const today = mounted ? planForToday(planner) : null;
  const todayBlocks = today?.blocks.filter((block) => block.kind !== "rest") ?? [];
  const planDone = todayBlocks.filter((block) => block.done).length;
  const planDoneRatio = todayBlocks.length ? planDone / todayBlocks.length : 0;
  const focusMinutesToday = focusSessions
    .filter((session) => (mounted ? dateKey(new Date(session.startedAt)) === dateKey() : false))
    .reduce((sum, session) => sum + session.minutes, 0);
  const mood = petMoodFromActivity({
    focusMinutesToday,
    planDoneRatio,
    streak,
    mistakesOpen: mistakes.length,
    lastMockScore: mockResults[0]?.score ?? null,
  });
  const accessory = petAccessoryFromActivity({
    focusMinutesToday,
    planDoneRatio,
    streak,
    mistakesOpen: mistakes.length,
    lastMockScore: mockResults[0]?.score ?? null,
  });
  const resolvedAccessory =
    profile?.petAccessory && profile.petAccessory !== "auto" ? profile.petAccessory : accessory;

  useEffect(() => {
    if (!open) return;
    endRef.current?.scrollIntoView({ block: "end" });
  }, [chat.length, open]);

  async function send(text: string) {
    const content = text.trim();
    if (!content || busy) return;
    const userMessage: ChatMessage = {
      id: nextChatId(),
      role: "user",
      content: content.slice(0, 500),
      at: new Date().toISOString(),
    };
    addChatMessage(userMessage);
    setInput("");
    setBusy(true);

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
            streak,
            weakSubjects: profile?.weakSubjects,
            todayDone: planDone,
            plannerSummary: todayBlocks
              .slice(0, 6)
              .map((block) => `${block.title} (${block.minutes}m, ${block.done ? "done" : "pending"})`)
              .join("; "),
            memories: [
              ...petMemories.slice(0, 5).map((memory) => memory.text),
              `${focusMinutesToday} focus minutes today`,
              mockResults[0]
                ? `Last mock ${mockResults[0].score}/${mockResults[0].maxScore}`
                : "No mock yet",
              lecturesWatched[0]
                ? `Last lecture ${lecturesWatched[0].title}`
                : "No lecture marked yet",
            ].slice(0, 8),
          },
          messages: [...chat, userMessage]
            .slice(-8)
            .map((message) => ({ role: message.role, content: message.content })),
        }),
      });
      const payload = (await response.json()) as { reply?: string };
      const reply = payload.reply ?? "Kuch gadbad ho gayi. Phir bhej.";
      addChatMessage({
        id: nextChatId("-r"),
        role: "assistant",
        content: reply,
        at: new Date().toISOString(),
      });
      if (voiceOn) speakPet(reply);
    } catch {
      const reply = "Network ne dhokha diya. Ek second, phir try kar.";
      addChatMessage({
        id: nextChatId("-e"),
        role: "assistant",
        content: reply,
        at: new Date().toISOString(),
      });
      if (voiceOn) speakPet(reply);
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    sendRef.current = send;
  });

  useEffect(() => {
    function onAsk(event: Event) {
      const detail = (event as CustomEvent<AskPetPayload>).detail;
      if (!detail?.prompt) return;
      const optionText = detail.options?.length
        ? `\nOptions: ${detail.options.map((option, index) => `${String.fromCharCode(65 + index)}. ${option}`).join(" | ")}`
        : "";
      const text = `Is question ko concept, method, hints aur final answer ke saath solve karo:\n${detail.prompt}${optionText}`;
      setOpen(true);
      setInput(text.slice(0, 500));
      window.setTimeout(() => void sendRef.current(text), 250);
    }
    window.addEventListener("padhle:ask-pet", onAsk);
    return () => window.removeEventListener("padhle:ask-pet", onAsk);
  }, []);

  async function sendImage(file: File | undefined) {
    if (!file || busy) return;
    const note = input.trim();
    setBusy(true);
    setInput("");
    addChatMessage({
      id: nextChatId(),
      role: "user",
      content: note ? `Photo bheja: ${note}`.slice(0, 500) : "Photo bheja. Is question ko solve karo.",
      at: new Date().toISOString(),
    });

    try {
      const image = await prepareImage(file);
      const response = await fetch("/api/ai/doubt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: note, subject: "General", image }),
      });
      const payload = (await response.json()) as { solution?: DoubtSolution; error?: string };
      if (!response.ok || !payload.solution) throw new Error(payload.error ?? "Photo solve nahi hui.");
      const reply = formatSolution(payload.solution);
      addChatMessage({
        id: nextChatId("-r"),
        role: "assistant",
        content: reply,
        at: new Date().toISOString(),
      });
      if (voiceOn) speakPet(reply);
    } catch (error) {
      const reply =
        error instanceof Error ? error.message : "Photo solve nahi hui. Clear photo ya text doubt bhej.";
      addChatMessage({
        id: nextChatId("-e"),
        role: "assistant",
        content: reply,
        at: new Date().toISOString(),
      });
      if (voiceOn) speakPet(reply);
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  if (!mounted) return null;

  return (
    <>
      {pathname === "/app" ? (
        <Link
          href="/app/adda"
          aria-label="Open ADDA group chat"
          title="ADDA group chat"
          className={cn(
            "fixed right-4 z-50 grid h-14 w-14 place-items-center rounded-full border-2 border-lime bg-lime text-ink shadow-[0_8px_30px_rgba(0,0,0,0.45)] transition hover:scale-105 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime focus-visible:ring-offset-2 focus-visible:ring-offset-ink motion-reduce:transform-none motion-reduce:transition-none",
            "bottom-[calc(8.5rem+env(safe-area-inset-bottom))] lg:bottom-[5.5rem]",
            open && "invisible scale-0 opacity-0",
          )}
        >
          <span className="flex flex-col items-center leading-none">
            <MessageCircle className="h-4 w-4" strokeWidth={2.4} />
            <span className="mt-0.5 text-[9px] font-bold uppercase tracking-widest">GC</span>
          </span>
        </Link>
      ) : null}

      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-label={open ? "Close pet chat" : "Chat with your pet"}
        className={cn(
          "fixed right-4 z-50 grid h-14 w-14 place-items-center rounded-full border-2 border-lime/50 bg-ink-2 text-ink shadow-[0_8px_30px_rgba(0,0,0,0.45)] transition hover:scale-105 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime focus-visible:ring-offset-2 focus-visible:ring-offset-ink motion-reduce:transform-none motion-reduce:transition-none",
          "bottom-[calc(4.5rem+env(safe-area-inset-bottom))] lg:bottom-6",
          open && "invisible scale-0 opacity-0",
        )}
      >
        <Pet mood={mood} color={profile?.petColor ?? "lime"} kind={profile?.petKind ?? "blob"} accessory={resolvedAccessory} size={44} float={false} name={profile?.petName ?? "Bhai"} />
      </button>

      {open ? (
        <section className="fixed inset-x-3 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-50 flex max-h-[72dvh] flex-col overflow-hidden rounded-3xl border border-line bg-ink-2 shadow-[0_24px_80px_rgba(0,0,0,0.6)] sm:inset-x-auto sm:right-6 sm:bottom-6 sm:w-[380px]">
          <header className="flex items-center gap-3 border-b border-line bg-ink px-4 py-3">
            <Pet mood={mood} color={profile?.petColor ?? "lime"} kind={profile?.petKind ?? "blob"} accessory={resolvedAccessory} size={42} float={false} name={profile?.petName ?? "Bhai"} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">{profile?.petName ?? "Bhai"}</p>
              <p className="text-[10px] text-paper/35">
                {busy ? "typing..." : `${mood} · ${focusMinutesToday} focus min today`}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                if (voiceOn) stopPetVoice();
                setVoiceOn((value) => !value);
              }}
              aria-label={voiceOn ? "Turn pet voice off" : "Turn pet voice on"}
              title={voiceOn ? "Voice on" : "Voice off"}
              className={cn("text-paper/30 hover:text-paper", voiceOn && "text-lime")}
            >
              {voiceOn ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
            </button>
            {chat.length ? (
              <button type="button" onClick={clearChat} aria-label="Clear chat" className="text-paper/30 hover:text-paper">
                <Trash2 className="h-4 w-4" />
              </button>
            ) : null}
            <button type="button" onClick={() => setOpen(false)} aria-label="Close chat" className="text-paper/30 hover:text-paper">
              <X className="h-4 w-4" />
            </button>
          </header>

          <div className="min-h-[160px] flex-1 space-y-2.5 overflow-y-auto px-3 py-3">
            {chat.length === 0 ? (
              <div className="space-y-3">
                <p className="rounded-2xl rounded-tl-md bg-paper/5 px-3 py-2.5 text-xs leading-relaxed text-paper/65">
                  Bol, {profile?.name?.split(" ")[0] ?? "bhai"}.{" "}
                  {petMemories[0]
                    ? `Pichhli baar yaad hai: ${petMemories[0].text}`
                    : "Aaj ka plan, mock ka dard, ya bas motivation chahiye?"}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {quickPrompts.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => send(prompt)}
                      className="rounded-full border border-line px-2.5 py-1.5 text-[10px] text-paper/45 transition hover:border-lime hover:text-lime"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              chat.map((message) => (
                <div
                  key={message.id}
                  className={cn(
                    "max-w-[88%] whitespace-pre-wrap rounded-2xl px-3 py-2 text-xs leading-relaxed",
                    message.role === "user"
                      ? "ml-auto rounded-br-md bg-lime text-ink"
                      : "rounded-tl-md bg-paper/5 text-paper/70",
                  )}
                >
                  <MathText>{message.content}</MathText>
                </div>
              ))
            )}
            {busy ? (
              <div className="flex items-center gap-1.5 rounded-2xl rounded-tl-md bg-paper/5 px-3 py-2.5">
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-lime [animation-delay:-0.3s]" />
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-lime [animation-delay:-0.15s]" />
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-lime" />
              </div>
            ) : null}
            <div ref={endRef} />
          </div>

          <form
            onSubmit={(event) => {
              event.preventDefault();
              send(input);
            }}
            className="flex items-center gap-2 border-t border-line bg-ink px-3 py-2.5"
          >
            <input
              ref={fileRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              capture="environment"
              className="hidden"
              onChange={(event) => sendImage(event.target.files?.[0])}
            />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              disabled={busy}
              aria-label="Scan a doubt with your camera"
              title="Scan a doubt"
              className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-line text-paper/45 transition hover:border-lime hover:text-lime disabled:opacity-40"
            >
              <ScanLine className="h-4 w-4" />
            </button>
            <input
              value={input}
              onChange={(event) => setInput(event.target.value.slice(0, 500))}
              placeholder="Doubt, plan ya photo..."
              className="h-9 min-w-0 flex-1 rounded-full border border-line bg-ink-2 px-3 text-xs outline-none focus:border-lime"
            />
            <button
              type="submit"
              disabled={busy || !input.trim()}
              aria-label="Send message"
              className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-lime text-ink disabled:opacity-40"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
          <p className="flex items-center justify-center gap-1 border-t border-line bg-ink py-1.5 text-[9px] text-paper/20">
            <Sparkles className="h-2.5 w-2.5" /> AI pet. Can be wrong. Your notes are the source of truth.
          </p>
        </section>
      ) : null}
    </>
  );
}

