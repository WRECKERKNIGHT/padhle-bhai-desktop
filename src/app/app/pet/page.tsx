"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Check,
  Coffee,
  Download,
  Flame,
  Hand,
  Heart,
  Music,
  RotateCcw,
  Sparkles,
  Target,
  Volume2,
  VolumeX,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { StickerShelf } from "@/components/brand/meme-stickers";
import { Pet, petAccessories, petKinds, petPalettes } from "@/components/pet/pet";
import { Button, ButtonLink } from "@/components/ui/button";
import { PageLoader } from "@/components/ui/page-loader";
import { downloadBhaiCard } from "@/lib/bhai-card";
import { speakPet, stopPetVoice } from "@/lib/pet-voice";
import { useStore } from "@/lib/store";
import { useMounted } from "@/lib/use-mounted";
import { cn, formatNumber } from "@/lib/utils";
import type { PetAccessory, PetColor, PetKind, PetMemory, PetMood, PetTrick } from "@/lib/types";

const colors: PetColor[] = ["lime", "tangerine", "butter"];
const moods: { id: PetMood; label: string }[] = [
  { id: "happy", label: "Happy" },
  { id: "idle", label: "Judgy" },
  { id: "hype", label: "Unhinged" },
  { id: "sleepy", label: "Sleepy" },
  { id: "focus", label: "Locked in" },
  { id: "sad", label: "Disappointed" },
  { id: "shy", label: "Shy" },
  { id: "stunned", label: "Stunned" },
  { id: "glazed", label: "Glazed" },
  { id: "ko", label: "Knocked out" },
  { id: "mindblown", label: "Mind blown" },
  { id: "love", label: "Love" },
  { id: "cool", label: "Too cool" },
  { id: "dizzy", label: "Dizzy" },
  { id: "proud", label: "Proud" },
];

const tricks: { id: PetTrick; label: string; line: string; mood: PetMood; icon: LucideIcon }[] = [
  { id: "high-five", label: "High five", line: "Haath de, bhai. Solid.", mood: "love", icon: Hand },
  { id: "chai", label: "Chai break", line: "Chai garam, padhai thandi. 5 minute.", mood: "happy", icon: Coffee },
  { id: "study", label: "Study mode", line: "Book khol. Main dekh raha hoon.", mood: "focus", icon: BookOpen },
  { id: "dance", label: "Bhangra", line: "DJ pet on the floor.", mood: "hype", icon: Music },
];

function memoryIcon(kind: PetMemory["kind"]) {
  switch (kind) {
    case "focus":
      return Flame;
    case "lecture":
      return BookOpen;
    case "quiz":
      return Sparkles;
    case "mock":
      return Zap;
    case "bond":
      return Heart;
    default:
      return Sparkles;
  }
}

export default function PetPage() {
  const router = useRouter();
  const mounted = useMounted();
  const profile = useStore((state) => state.profile);
  const updateProfile = useStore((state) => state.updateProfile);
  const xp = useStore((state) => state.xp);
  const streak = useStore((state) => state.streak);
  const answered = useStore((state) => state.answered);
  const mistakesFixed = useStore((state) => state.mistakesFixed);
  const stickers = useStore((state) => state.stickers);
  const ownedUpgrades = useStore((state) => state.ownedUpgrades);
  const petBond = useStore((state) => state.petBond);
  const petMemories = useStore((state) => state.petMemories);
  const playWithPet = useStore((state) => state.playWithPet);
  const answerLog = useStore((state) => state.answerLog);
  const focusSessions = useStore((state) => state.focusSessions);
  const lectureFocusSessions = useStore((state) => state.lectureFocusSessions);
  const lectures = useStore((state) => state.lectures);
  const resetAll = useStore((state) => state.resetAll);

  const [name, setName] = useState("Bhai");
  const [color, setColor] = useState<PetColor>("lime");
  const [kind, setKind] = useState<PetKind>("blob");
  const [accessory, setAccessory] = useState<PetAccessory>("auto");
  const [mood, setMood] = useState<PetMood>("happy");
  const [saved, setSaved] = useState(false);
  const [ready, setReady] = useState(false);
  const [trickLine, setTrickLine] = useState<string | null>(null);
  const [cardBusy, setCardBusy] = useState(false);
  const [cardDone, setCardDone] = useState(false);
  const [voiceOn, setVoiceOn] = useState(false);
  const prefilled = useRef(false);

  useEffect(() => {
    if (!mounted || prefilled.current) return;
    prefilled.current = true;
    setName(profile?.petName ?? "Bhai");
    setColor(profile?.petColor ?? "lime");
    setKind(profile?.petKind ?? "blob");
    setAccessory(profile?.petAccessory ?? "auto");
    setReady(true);
  }, [mounted, profile]);

  if (!mounted || !ready) {
    return <PageLoader label="Pet desk load ho raha hai" />;
  }


  function save() {
    updateProfile({ petName: name.trim() || "Bhai", petColor: color, petKind: kind, petAccessory: accessory });
    setSaved(true);
    window.setTimeout(() => setSaved(false), 1600);
  }

  function reset() {
    if (!window.confirm("Wipe your desk, XP, mistakes and pet? This cannot be undone.")) return;
    resetAll();
    router.push("/");
  }

  function doTrick(trick: (typeof tricks)[number]) {
    setMood(trick.mood);
    setTrickLine(trick.line);
    playWithPet(trick.id);
    if (voiceOn) speakPet(trick.line);
  }

  async function makeCard() {
    setCardBusy(true);
    try {
      await downloadBhaiCard({
        petName: name,
        studentName: profile?.name ?? "Bhai",
        exam: profile?.exam ?? "jee-main",
        level: profile?.level ?? "Just starting",
        petKind: kind,
        petColor: color,
        streak,
        xp,
        focusMinutes,
        lectures: lectures.length,
        quizCorrect,
        bond: petBond,
        topSubject,
      });
      setCardDone(true);
      window.setTimeout(() => setCardDone(false), 2200);
    } catch {
      setTrickLine("Card export me dikkat aayi. Ek baar phir try kar.");
    } finally {
      setCardBusy(false);
    }
  }

  const focusMinutes =
    focusSessions.reduce((sum, session) => sum + session.minutes, 0) +
    lectureFocusSessions.reduce((sum, session) => sum + session.focusMinutes, 0);
  const quizCorrect = lectureFocusSessions.reduce((sum, session) => sum + session.quizCorrect, 0);
  const subjectCounts = answerLog.reduce<Record<string, number>>((acc, entry) => {
    acc[entry.subject] = (acc[entry.subject] ?? 0) + 1;
    return acc;
  }, {});
  const topSubject =
    Object.entries(subjectCounts).sort((left, right) => right[1] - left[1])[0]?.[0] ?? "All subjects";
  const hasCometPet = ownedUpgrades.includes("pet-comet");
  const bondLevel = Math.floor(petBond / 10);
  const bondLabel =
    petBond >= 100 ? "Family" : petBond >= 50 ? "Best friend" : petBond >= 20 ? "Partner" : "Naya bhai";
  const bondProgress = ((petBond % 10) / 10) * 100;
  const missions = [
    { label: "Focus buddy", detail: "25 focus minutes", value: focusMinutes, goal: 25, bar: "bg-lime" },
    { label: "Quiz brain", detail: "25 questions answered", value: answered, goal: 25, bar: "bg-sky" },
    { label: "Mistake chef", detail: "10 mistakes fixed", value: mistakesFixed, goal: 10, bar: "bg-tangerine" },
    { label: "Lecture lock", detail: "3 lectures watched", value: lectures.length, goal: 3, bar: "bg-butter" },
    { label: "Quiz streak", detail: "15 correct quiz answers", value: quizCorrect, goal: 15, bar: "bg-mint" },
  ];
  const fallbackMemories: PetMemory[] = [
    ...focusSessions.slice(0, 3).map((session) => ({
      id: `fallback-focus-${session.id}`,
      key: `fallback-focus-${session.id}`,
      kind: "focus" as const,
      text: `${session.minutes} min focus: ${session.task}`,
      at: session.startedAt,
    })),
    ...lectures.slice(0, 3).map((lecture) => ({
      id: `fallback-lecture-${lecture.videoId}`,
      key: `fallback-lecture-${lecture.videoId}`,
      kind: "lecture" as const,
      text: `Watched "${lecture.title}" (${lecture.subject}).`,
      at: lecture.updatedAt,
    })),
  ]
    .sort((left, right) => right.at.localeCompare(left.at))
    .slice(0, 6);
  const diary = petMemories.length > 0 ? petMemories.slice(0, 6) : fallbackMemories;

  return (
    <div className="mx-auto max-w-4xl">
      <p className="mono-label text-lime">Your bhai</p>
      <h1 className="display mt-2 text-4xl sm:text-5xl">{name} ka ghar.</h1>
      <p className="mt-3 max-w-xl text-sm leading-relaxed text-paper/50">
        It lives on your desk, eats XP and keeps a very honest record of your consistency. Customise it, then
        get back to work.
      </p>

      <div className="mt-8 grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
        <section className="relative overflow-hidden rounded-[1.5rem] border border-line bg-ink-2 p-5 sm:p-7">
          <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-lime/10 blur-3xl" />
          <div className="relative flex justify-center">
            <Pet mood={mood} color={color} kind={kind} accessory={accessory} name={name} size={280} />
          </div>

          <div className="relative mt-4 flex flex-wrap justify-center gap-1.5">
            {moods.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setMood(item.id)}
                className={cn(
                  "rounded-full border px-3 py-1.5 text-[11px] transition",
                  mood === item.id
                    ? "border-lime bg-lime text-ink"
                    : "border-line text-paper/50 hover:border-paper/35",
                )}
                aria-pressed={mood === item.id}
              >
                {item.label}
              </button>
            ))}
          </div>
        </section>

        <div className="space-y-5">
          <section className="ink-card p-5">
            <label className="block">
              <span className="mono-label text-paper/40">Name</span>
              <input
                value={name}
                onChange={(event) => setName(event.target.value.slice(0, 18))}
                maxLength={18}
                className="mt-2 h-11 w-full rounded-2xl border border-line bg-ink px-4 text-sm text-paper outline-none transition focus:border-lime"
              />
            </label>

            <div className="mt-5">
              <span className="mono-label text-paper/40">Species</span>
              <div className="mt-2 grid grid-cols-2 gap-1.5">
                {petKinds.map((item) => {
                  const locked = item.id === "comet" && !hasCometPet;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      disabled={locked}
                      onClick={() => setKind(item.id)}
                      className={cn(
                        "rounded-xl border px-3 py-2 text-left transition",
                        kind === item.id ? "border-lime bg-lime/10" : "border-line hover:border-paper/35",
                        locked && "cursor-not-allowed opacity-40",
                      )}
                      aria-pressed={kind === item.id}
                      title={locked ? "Unlock Comet Pet in the Credit Lab" : item.line}
                    >
                      <span className="block text-[11px] font-medium">
                        {locked ? `${item.label} · Locked` : item.label}
                      </span>
                      <span className="mt-0.5 block truncate text-[9px] text-paper/30">{item.line}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-5">
              <span className="mono-label text-paper/40">Colour</span>
              <div className="mt-2 flex gap-2">
                {colors.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setColor(item)}
                    className={cn(
                      "flex items-center gap-2 rounded-full border px-3 py-1.5 text-[11px] transition",
                      color === item ? "border-lime text-paper" : "border-line text-paper/50",
                    )}
                    aria-pressed={color === item}
                  >
                    <span
                      className="h-3 w-3 rounded-full border border-ink/20"
                      style={{ background: petPalettes[item].body }}
                    />
                    {petPalettes[item].label}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-5">
              <span className="mono-label text-paper/40">Accessory</span>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {petAccessories.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setAccessory(item.id)}
                    className={cn(
                      "rounded-full border px-3 py-1.5 text-[10px] transition",
                      accessory === item.id
                        ? "border-lime bg-lime text-ink"
                        : "border-line text-paper/45 hover:border-paper/35",
                    )}
                    aria-pressed={accessory === item.id}
                    title={item.line}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
              <p className="mt-1.5 text-[10px] text-paper/25">
                Auto wears sunglasses, headphones, a crown or a halo based on today&apos;s work.
              </p>
            </div>

            <Button onClick={save} size="md" className="mt-5 w-full">
              {saved ? (
                <>
                  Saved <Check className="h-4 w-4" strokeWidth={3} />
                </>
              ) : (
                <>
                  Save pet <ArrowRight className="h-4 w-4" />
                </>
              )}
            </Button>
          </section>

          <section className="grid grid-cols-2 gap-2.5">
            <div className="rounded-2xl border border-line bg-ink-2 p-4">
              <p className="mono-label text-paper/30">XP</p>
              <p className="display mt-1 text-2xl">{formatNumber(xp)}</p>
            </div>
            <div className="rounded-2xl border border-line bg-ink-2 p-4">
              <p className="mono-label text-paper/30">Fixes</p>
              <p className="display mt-1 text-2xl">{mistakesFixed}</p>
            </div>
            <div className="rounded-2xl border border-line bg-ink-2 p-4">
              <p className="mono-label text-paper/30">Streak</p>
              <p className="display mt-1 flex items-center gap-1.5 text-2xl">
                <Flame className="h-5 w-5 text-lime" />
                {streak}
              </p>
            </div>
            <div className="rounded-2xl border border-line bg-ink-2 p-4">
              <p className="mono-label text-paper/30">Answered</p>
              <p className="display mt-1 flex items-center gap-1.5 text-2xl">
                <Zap className="h-5 w-5 text-lime" />
                {answered}
              </p>
            </div>
          </section>

          <section className="ink-card p-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Target className="h-4 w-4 text-lime" />
                <h2 className="text-sm font-semibold">Pet missions</h2>
              </div>
              <span className="text-[10px] text-paper/30">
                {missions.filter((mission) => mission.value >= mission.goal).length}/{missions.length} cleared
              </span>
            </div>
            <ul className="mt-3 space-y-2.5">
              {missions.map((mission) => {
                const percent = Math.min(100, Math.round((mission.value / mission.goal) * 100));
                const done = mission.value >= mission.goal;
                return (
                  <li key={mission.label}>
                    <div className="flex items-center justify-between gap-2 text-[10px]">
                      <span className={cn("font-semibold", done ? "text-lime" : "text-paper/55")}>
                        {done ? <Check className="mr-1 inline h-3 w-3" /> : null}
                        {mission.label}
                      </span>
                      <span className="text-paper/30">
                        {Math.min(mission.value, mission.goal)}/{mission.goal}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[9px] text-paper/25">{mission.detail}</p>
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-paper/10">
                      <div className={cn("h-full rounded-full transition-all", mission.bar)} style={{ width: `${percent}%` }} />
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>

          <ButtonLink href="/app/practice" variant="outline" size="md" className="w-full">
            Go feed it
            <ArrowRight className="h-4 w-4" />
          </ButtonLink>
        </div>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <section className="ink-card p-5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Heart className="h-4 w-4 text-lime" />
              <h2 className="text-sm font-semibold">Pet tricks</h2>
            </div>
            <button
              type="button"
              onClick={() => {
                if (voiceOn) stopPetVoice();
                setVoiceOn((value) => !value);
              }}
              aria-label={voiceOn ? "Turn pet voice off" : "Turn pet voice on"}
              title={voiceOn ? "Voice on" : "Voice off"}
              className={cn(
                "grid h-7 w-7 place-items-center rounded-full border border-line text-paper/35 transition hover:border-lime hover:text-lime",
                voiceOn && "border-lime text-lime",
              )}
            >
              {voiceOn ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
            </button>
            <span className="rounded-full border border-line px-2.5 py-1 text-[10px] text-paper/35">
              Bond {petBond}
            </span>
          </div>
          <p className="mt-1.5 text-[11px] text-paper/35">
            Chhoti chhoti baatein. Bond badhta hai, diary me yaad rehta hai.
          </p>

          <div className="mt-3 grid grid-cols-2 gap-1.5">
            {tricks.map((trick) => {
              const Icon = trick.icon;
              return (
                <button
                  key={trick.id}
                  type="button"
                  onClick={() => doTrick(trick)}
                  className="flex items-center gap-2 rounded-xl border border-line px-3 py-2.5 text-left text-[11px] text-paper/55 transition hover:border-lime/50 hover:text-lime"
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  {trick.label}
                </button>
              );
            })}
          </div>

          <div className="mt-3 flex items-center gap-3 rounded-2xl bg-paper/5 p-3">
            <Pet mood={mood} color={color} kind={kind} accessory={accessory} name={name} size={58} float={false} />
            <p className="text-[11px] leading-relaxed text-paper/50">
              {trickLine ?? "High five, chai ya bhangra? Pet ka mood badal jayega."}
            </p>
          </div>

          <div className="mt-3">
            <div className="flex items-center justify-between text-[10px] text-paper/35">
              <span>{bondLabel} · level {bondLevel}</span>
              <span>{petBond % 10}/10 to next</span>
            </div>
            <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-paper/10">
              <div className="h-full rounded-full bg-lime transition-all" style={{ width: `${bondProgress}%` }} />
            </div>
          </div>
        </section>

        <section className="ink-card p-5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-butter" />
              <h2 className="text-sm font-semibold">Bhai ki diary</h2>
            </div>
            <span className="text-[10px] text-paper/30">
              {petMemories.length > 0 ? `${petMemories.length} memories` : "auto memory"}
            </span>
          </div>

          {diary.length === 0 ? (
            <p className="mt-4 rounded-2xl border border-dashed border-line px-4 py-6 text-center text-[11px] leading-relaxed text-paper/35">
              Diary khaali hai. Ek focus session, lecture lock ya mock do. Pet sab yaad rakhta hai.
            </p>
          ) : (
            <ul className="mt-3 space-y-2.5">
              {diary.map((memory) => {
                const Icon = memoryIcon(memory.kind);
                return (
                  <li key={memory.id} className="flex gap-2.5">
                    <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full border border-line bg-ink text-lime">
                      <Icon className="h-3.5 w-3.5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-[11px] leading-relaxed text-paper/60">{memory.text}</p>
                      <p className="mt-0.5 text-[9px] text-paper/25">
                        {new Date(memory.at).toLocaleDateString("en-IN", { day: "2-digit", month: "short" })}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}

          <Button onClick={makeCard} disabled={cardBusy} variant="outline" size="sm" className="mt-4 w-full">
            {cardDone ? (
              <>
                <Check className="h-3.5 w-3.5 text-lime" /> Bhai Card downloaded
              </>
            ) : (
              <>
                <Download className="h-3.5 w-3.5" /> {cardBusy ? "Card ban raha hai..." : "Download Bhai Card"}
              </>
            )}
          </Button>
          <p className="mt-1.5 text-center text-[10px] text-paper/25">
            Shareable PNG: pet, streak, XP, focus minutes, top subject.
          </p>
        </section>
      </div>

      <div className="mt-8">
        <StickerShelf earned={stickers} />
      </div>

      <section className="mt-10 rounded-2xl border border-line bg-ink-2/50 p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-paper/40" />
            <div>
              <p className="text-sm font-medium">Reset this device</p>
              <p className="mt-1 text-xs text-paper/40">
                Wipes your local profile, XP, streak and mistakes. No undo. Your pet will not forgive you.
              </p>
            </div>
          </div>
          <Button onClick={reset} variant="outline" size="sm" className="shrink-0">
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </Button>
        </div>
      </section>
    </div>
  );
}
