"use client";

import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpenCheck,
  Brain,
  Check,
  Flame,
  GraduationCap,
  Lightbulb,
  Play,
  Rocket,
  Snowflake,
  Sparkles,
  Target,
  Video,
  Zap,
} from "lucide-react";
import { Pet } from "@/components/pet/pet";
import { examBySlug, exams } from "@/lib/content";
import { missionBonus, missionDefs } from "@/lib/missions";
import { petAccessoryFromActivity } from "@/lib/pet-mood";
import { planForToday } from "@/lib/planner";
import { publishedQuestionById as questionById } from "@/lib/question-bank";
import { useStore } from "@/lib/store";
import {
  patternForSource,
  sourceById,
  subjectsForSource,
  totalChaptersForSource,
  type StudyClass,
} from "@/lib/study-library";
import { cn, dateKey, daysUntil, formatNumber, percent } from "@/lib/utils";
import type { PetMood } from "@/lib/types";

const missionIcons = {
  fix: Brain,
  drill: Zap,
  recall: Lightbulb,
} as const;

const targetLabels: Record<string, string> = {
  "top-1": "Top 1%",
  "top-5": "Top 5%",
  "top-10": "Top 10%",
  "top-20": "Top 20%",
  improve: "Improve",
};

export function StarterQuest() {
  const answered = useStore((state) => state.answered);
  const profile = useStore((state) => state.profile);
  const planner = useStore((state) => state.planner);
  if (answered >= 3) return null;

  const setupDone = Boolean(profile && planner);
  const drillDone = answered > 0;
  const petDone = Boolean(profile?.petName?.trim());
  const steps = [
    {
      label: "Setup",
      title: "Apna exam aur plan",
      note: setupDone ? "Desk ready hai." : "Board, class aur study time choose karo.",
      done: setupDone,
    },
    {
      label: "First win",
      title: "Ek 3-question drill",
      note: drillDone ? `${answered} question ho gaye.` : "Bas teen sawaal. Accuracy se shuru.",
      done: drillDone,
    },
    {
      label: "Companion",
      title: "Apne bhai ko naam do",
      note: petDone ? `${profile?.petName} tumhara intezaar kar raha hai.` : "Ek naam, ek colour. Bas itna.",
      done: petDone,
    },
  ];
  const done = steps.filter((step) => step.done).length;
  const nextHref = !setupDone
    ? "/onboarding"
    : !drillDone
      ? "/app/practice?starter=1"
      : !petDone
        ? "/app/pet"
        : "/app";
  const nextLabel = !setupDone
    ? "Finish setup"
    : !drillDone
      ? "Start first drill"
      : !petDone
        ? "Name my bhai"
        : "Open my desk";

  return (
    <section className="relative overflow-hidden rounded-[1.75rem] border-2 border-ink bg-lime p-5 text-ink shadow-[6px_6px_0_0_#0B0B0C] sm:p-6">
      <div className="pointer-events-none absolute inset-0 dot-grid opacity-20" />
      <div className="relative flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="mono-label flex items-center gap-2 text-ink/55">
            <Rocket className="h-3.5 w-3.5" /> First 10 minutes
          </p>
          <h2 className="display mt-2 text-3xl sm:text-4xl">Start ka pehla win.</h2>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-ink/65">
            Setup, ek chhota drill, aur apna bhai. Teen chhote steps - phir desk khud bata dega kya karna hai.
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-3">
          <p className="display text-5xl leading-none">{done}/3</p>
          <Link
            href={nextHref}
            className="inline-flex min-h-11 items-center gap-2 rounded-full bg-ink px-5 text-xs font-semibold text-paper transition hover:bg-ink-3"
          >
            {nextLabel} <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      <ol className="relative mt-5 grid gap-2 sm:grid-cols-3">
        {steps.map((step, index) => (
          <li
            key={step.label}
            className={cn(
              "rounded-2xl border-2 p-3.5",
              step.done ? "border-ink/20 bg-paper/75" : "border-ink/15 bg-paper/35",
            )}
          >
            <div className="flex items-center gap-2">
              <span
                className={cn(
                  "grid h-7 w-7 shrink-0 place-items-center rounded-full text-[10px] font-bold",
                  step.done ? "bg-ink text-lime" : "bg-ink/10 text-ink/50",
                )}
              >
                {step.done ? <Check className="h-3.5 w-3.5" strokeWidth={3} /> : index + 1}
              </span>
              <p className="mono-label text-ink/45">{step.label}</p>
            </div>
            <p className="mt-2 text-sm font-semibold leading-snug">{step.title}</p>
            <p className="mt-1 text-[11px] leading-relaxed text-ink/55">{step.note}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function CareerAnchor() {
  const profile = useStore((state) => state.profile);
  const missions = useStore((state) => state.missions);
  const mistakes = useStore((state) => state.mistakes);
  const updateProfile = useStore((state) => state.updateProfile);
  const exam = examBySlug(profile?.exam ?? "jee-main") ?? exams[0];
  const days = daysUntil(exam.date);
  const done = missionDefs.filter((mission) => missions[`${dateKey()}:${mission.id}`]).length;
  const target = profile?.targetPercentile
    ? (targetLabels[profile.targetPercentile] ?? profile.targetPercentile)
    : null;
  const goal = profile?.aspirations?.trim() ?? "";

  const commitGoal = (value: string) => {
    const next = value.trim().slice(0, 80);
    if (next !== goal) updateProfile({ aspirations: next });
  };

  return (
    <section className="relative overflow-hidden rounded-[1.75rem] border-2 border-ink bg-sky p-5 text-ink shadow-[6px_6px_0_0_#0B0B0C] sm:p-6">
      <span className="pointer-events-none absolute -right-6 -top-10 text-9xl opacity-15">🎯</span>
      <div className="relative flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mono-label text-ink/55">Career anchor</p>
          <h2 className="display mt-2 max-w-2xl text-3xl text-balance sm:text-4xl">
            {exam.name} ke {days} din.{" "}
            <span className="serif italic text-ink/60">Aaj ka step, kal ka option.</span>
          </h2>
          <p className="mt-3 max-w-2xl text-sm font-medium leading-relaxed text-ink/65">
            Ye mood app nahi hai. {exam.seats} tak ka raasta har din thoda chhota karta hai. Teen kaam, 25 minute —
            poore karoge to kal ka pehla question pehle se ready hoga.
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-3 sm:flex-col sm:items-end">
          <div className="rounded-2xl border-2 border-ink bg-ink px-5 py-4 text-center">
            <p className="display text-5xl leading-none text-lime">{days}</p>
            <p className="mt-1 text-[10px] uppercase tracking-widest text-paper/60">days left</p>
          </div>
          <p className="text-[11px] font-semibold text-ink/60">today {done}/3</p>
        </div>
      </div>

      <div className="relative mt-5 grid gap-2 sm:grid-cols-3">
        <div className="rounded-2xl border-2 border-ink/25 bg-paper px-4 py-3">
          <p className="mono-label text-ink/55">Private goal</p>
          <input
            key={goal}
            id="career-goal"
            defaultValue={goal}
            maxLength={80}
            placeholder="IIT Bombay / AIIMS / DU"
            onBlur={(event) => commitGoal(event.currentTarget.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") event.currentTarget.blur();
            }}
            className="mt-1.5 w-full rounded-lg border border-ink/20 bg-paper px-2 py-1 text-sm font-medium text-ink outline-none transition placeholder:text-ink/30 focus:border-ink"
            aria-label="Private career goal. Only visible to you."
          />
          <p className="mt-1 text-[10px] font-medium text-ink/45">
            {target ? `${target} · ` : ""}Sirf tum dekh sakte ho.
          </p>
        </div>
        <div className="rounded-2xl border-2 border-ink bg-tangerine px-4 py-3">
          <p className="mono-label text-ink/55">Aaj ka non-negotiable</p>
          <p className="mt-1.5 text-sm font-semibold text-ink/80">
            {mistakes.length > 0
              ? `Pehla mistake fix karo. ${mistakes.length} bank me hain.`
              : "Ek 60-second drill. Bas shuru."}
          </p>
          <Link
            href={mistakes.length > 0 ? "/app/mistakes" : "/app/practice"}
            className="mt-2 inline-flex items-center gap-1 text-[11px] font-bold text-ink"
          >
            {mistakes.length > 0 ? "Open mistake bank" : "Start drill"} <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
        <div className="rounded-2xl border-2 border-ink bg-butter px-4 py-3">
          <p className="mono-label text-ink/55">Kal ka reason</p>
          <p className="mt-1.5 text-sm font-semibold text-ink/80">
            {mistakes.length > 0
              ? "Aaj fix kiya to kal wahi question dobara nahi khayega."
              : "Aaj ka drill kal ke plan ko clear rakhega."}
          </p>
          <p className="mt-2 text-[10px] font-medium text-ink/50">
            Serious matlab daantna nahi. Aaj ka step poora karna.
          </p>
        </div>
      </div>

      <div className="relative mt-4 flex items-center gap-2 text-[11px] font-medium text-ink/55">
        <Target className="h-3.5 w-3.5 text-ink/70" />
        <span>Goal private hai. Koi leaderboard nahi, koi public comparison nahi.</span>
      </div>
    </section>
  );
}

export function TodayMissions() {
  const today = dateKey();
  const missions = useStore((state) => state.missions);
  const missionClaims = useStore((state) => state.missionClaims);
  const toggleMission = useStore((state) => state.toggleMission);
  const mistakes = useStore((state) => state.mistakes);

  const done = missionDefs.filter((mission) => missions[`${today}:${mission.id}`]).length;
  const allDone = done === missionDefs.length;
  const bonusClaimed = Boolean(missionClaims[`${today}:all`]);

  return (
    <section className="relative overflow-hidden rounded-[1.5rem] border-2 border-ink bg-butter p-5 text-ink shadow-[5px_5px_0_0_#0B0B0C] sm:p-6">
      <span className="pointer-events-none absolute -right-4 -top-6 text-7xl opacity-15">🎯</span>
      <div className="relative flex items-start justify-between gap-3">
        <div>
          <p className="mono-label text-ink/55">Today's 3</p>
          <h2 className="display mt-1 text-2xl">Aaj ka 3-step.</h2>
        </div>
        <span className="rounded-full border-2 border-ink/20 bg-paper/50 px-3 py-1 text-xs font-bold text-ink/70">
          {done}/3 done
        </span>
      </div>

      <div className="relative mt-4 h-2 overflow-hidden rounded-full border border-ink/15 bg-paper/45">
        <div
          className="h-full rounded-full bg-ink transition-all duration-500"
          style={{ width: `${(done / missionDefs.length) * 100}%` }}
        />
      </div>

      <ul className="relative mt-5 space-y-1">
        {missionDefs.map((mission) => {
          const checked = Boolean(missions[`${today}:${mission.id}`]);
          const claimed = Boolean(missionClaims[`${today}:${mission.id}`]);
          const Icon = missionIcons[mission.id];
          return (
            <li key={mission.id} className="flex items-center gap-3 rounded-2xl border border-ink/10 bg-paper/35 px-2.5 py-2.5">
              <button
                type="button"
                onClick={() => toggleMission(mission.id)}
                aria-pressed={checked}
                aria-label={`Mark ${mission.title} as ${checked ? "not done" : "done"}`}
                className={`grid h-6 w-6 shrink-0 place-items-center rounded-full border-2 transition ${
                  checked ? "border-ink bg-ink text-lime" : "border-ink/30 text-transparent hover:border-ink/60"
                }`}
              >
                <Check className="h-3.5 w-3.5" strokeWidth={3} />
              </button>
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl border border-ink/15 bg-paper/60 text-ink/65">
                <Icon className="h-4 w-4" />
              </span>
              <Link href={mission.href} className="min-w-0 flex-1">
                <span className={`block truncate text-sm font-semibold ${checked ? "text-ink/40 line-through" : "text-ink"}`}>
                  {mission.title}
                </span>
                <span className="block truncate text-xs font-medium text-ink/55">
                  {claimed
                    ? "Reward claimed. Good."
                    : mission.id === "fix" && mistakes.length > 0
                      ? `${mistakes.length} waiting in the bank`
                      : mission.meta}
                </span>
              </Link>
              <span className="hidden rounded-full border border-ink/20 bg-paper/40 px-2 py-0.5 text-[10px] font-semibold text-ink/55 sm:block">
                +{mission.xp} XP · {mission.coins} coins
              </span>
              <Link href={mission.href} aria-label={`Open ${mission.title}`} className="text-ink/40 hover:text-ink">
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </li>
          );
        })}
      </ul>

      {allDone ? (
        <div className="mt-4 rounded-2xl border-2 border-ink bg-ink px-4 py-3 text-paper">
          <p className="flex items-center gap-2 text-sm font-semibold">
            <Sparkles className="h-4 w-4 text-lime" />
            Desk clear. Aaj ka 1% done.
          </p>
          <p className="mt-1 text-[11px] font-medium text-paper/60">
            {bonusClaimed
              ? `${missionBonus.label} claimed: +${missionBonus.xp} XP, +${missionBonus.coins} coins.`
              : "Bonus is adding to your desk now."}
          </p>
        </div>
      ) : (
        <div className="mt-4 flex flex-col gap-1 border-t border-ink/15 pt-4 text-xs font-medium text-ink/50 sm:flex-row sm:items-center sm:justify-between">
          <span>Tap a circle to mark it. Countdown reset nahi hota.</span>
          <span className="text-ink/40">
            All 3: +{missionBonus.xp} XP · +{missionBonus.coins} coins
          </span>
        </div>
      )}
    </section>
  );
}

export function LastLecture() {
  const lectures = useStore((state) => state.lectures);
  const latest = [...lectures]
    .filter((lecture) => lecture.watchedSec > 0 || lecture.completed)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))[0];
  const watched = latest
    ? latest.completed
      ? 100
      : Math.min(95, Math.round((latest.watchedSec / 2700) * 100))
    : 0;

  return (
    <section className="ink-card overflow-hidden p-5">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Video className="h-4 w-4 text-lime" />
          <h2 className="text-sm font-semibold">Last lecture</h2>
        </div>
        <Link href="/app/lectures" className="text-[11px] text-paper/35 transition hover:text-lime">
          All lectures
        </Link>
      </div>

      {latest ? (
        <>
          <p className="mt-3 line-clamp-2 text-sm font-medium leading-snug">{latest.title}</p>
          <p className="mt-1 text-[11px] text-paper/40">
            {latest.subject} · {latest.channel}
          </p>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-paper/10">
            <div className="h-full rounded-full bg-lime" style={{ width: `${watched}%` }} />
          </div>
          <div className="mt-2 flex items-center justify-between text-[10px] text-paper/35">
            <span>{latest.completed ? "Completed" : `${watched}% of 45m`}</span>
            <span>{Math.round(latest.watchedSec / 60)} min logged</span>
          </div>
          <Link
            href={`/app/lectures?resume=${encodeURIComponent(latest.videoId)}`}
            className="mt-4 flex h-10 items-center justify-center gap-2 rounded-full bg-lime text-xs font-semibold text-ink transition hover:brightness-105"
          >
            <Play className="h-3.5 w-3.5" />
            {latest.completed ? "Watch next one" : "Pick up where you left"}
          </Link>
        </>
      ) : (
        <div className="mt-3">
          <p className="text-sm text-paper/60">Lecture shelf is still closed.</p>
          <p className="mt-1 text-xs leading-relaxed text-paper/35">
            Open one chapter, watch ten minutes, and it will wait here for you tomorrow.
          </p>
          <Link
            href="/app/lectures"
            className="mt-4 flex h-10 items-center justify-center gap-2 rounded-full border border-line text-xs font-semibold text-paper/70 transition hover:border-lime hover:text-lime"
          >
            Find first lecture
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}
    </section>
  );
}

export function StudyShelf() {
  const profile = useStore((state) => state.profile);
  const board = sourceById(profile?.studySource ?? profile?.board ?? "cbse");
  const isExam = board.kind === "exam";
  const classValue = Number(profile?.studyClass ?? 10);
  const klass: StudyClass = isExam
    ? 12
    : classValue === 9 || classValue === 10 || classValue === 11 || classValue === 12
      ? classValue
      : 10;
  const subjects = subjectsForSource(board.id, klass);
  const chapters = totalChaptersForSource(board.id, klass);
  const pattern = patternForSource(board.id, klass);

  return (
    <section className="relative overflow-hidden rounded-[1.5rem] border-2 border-ink bg-sky p-5 text-ink shadow-[5px_5px_0_0_#0B0B0C]">
      <div className="pointer-events-none absolute -right-4 -top-8 text-8xl opacity-15">📚</div>
      <div className="relative flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <BookOpenCheck className="h-4 w-4 text-ink" />
          <h2 className="text-sm font-semibold">Study shelf</h2>
        </div>
        <Link href="/app/study" className="text-[11px] font-semibold text-ink/60 transition hover:text-ink">
          Open all
        </Link>
      </div>

      <div className="relative mt-3 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="mono-label text-ink/50">{isExam ? "Entrance exam" : board.kind === "national" ? "National board" : "State board"}</p>
          <h3 className="display mt-1 text-2xl leading-tight">{board.short}</h3>
          <p className="mt-1 text-[11px] font-medium leading-relaxed text-ink/60">
            {isExam ? "Class 11-12" : `Class ${klass}`} · {board.region}
          </p>
        </div>
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl border-2 border-ink bg-paper text-ink shadow-[3px_3px_0_0_#0B0B0C]">
          <GraduationCap className="h-5 w-5" />
        </span>
      </div>

      <div className="relative mt-3 grid grid-cols-3 gap-2 text-center">
        {[
          { label: "Subjects", value: String(subjects.length), tone: "bg-paper" },
          { label: "Chapters", value: String(chapters), tone: "bg-lime" },
          { label: "Paper", value: `${pattern.durationMinutes}m`, tone: "bg-tangerine" },
        ].map((item) => (
          <div key={item.label} className={cn("rounded-xl border-2 border-ink px-2 py-2 text-ink", item.tone)}>
            <p className="mono-label text-ink/55">{item.label}</p>
            <p className="display mt-0.5 text-lg text-ink">{item.value}</p>
          </div>
        ))}
      </div>

      <div className="relative mt-3 flex flex-wrap gap-1.5">
        {subjects.slice(0, 4).map((subject) => (
          <Link
            key={subject}
            href={
              isExam
                ? `/app/study?source=${board.id}&subject=${encodeURIComponent(subject)}`
                : `/app/study?board=${board.id}&class=${klass}&subject=${encodeURIComponent(subject)}`
            }
            className="rounded-full border-2 border-ink/20 bg-paper/50 px-2.5 py-1 text-[10px] font-semibold text-ink/70 transition hover:border-ink hover:bg-paper"
          >
            {subject}
          </Link>
        ))}
      </div>

      <Link
        href={isExam ? `/app/study?source=${board.id}` : `/app/study?board=${board.id}&class=${klass}`}
        className="relative mt-4 flex h-10 items-center justify-center gap-2 rounded-full border-2 border-ink bg-ink text-xs font-semibold text-paper transition hover:bg-ink-3"
      >
        Open chapter shelf <ArrowRight className="h-3.5 w-3.5" />
      </Link>
    </section>
  );
}

export function StreakStrip() {
  const streak = useStore((state) => state.streak);
  const bestStreak = useStore((state) => state.bestStreak);
  const streakFreezes = useStore((state) => state.streakFreezes);
  const lastFreezeAt = useStore((state) => state.lastFreezeAt);
  const lastActive = useStore((state) => state.lastActive);

  const active = new Set<string>();
  if (lastActive) {
    const base = new Date(`${lastActive}T12:00:00`);
    for (let i = 0; i < streak; i += 1) {
      const day = new Date(base);
      day.setDate(base.getDate() - i);
      active.add(dateKey(day));
    }
  }

  const days = Array.from({ length: 7 }, (_, index) => {
    const day = new Date();
    day.setDate(day.getDate() - (6 - index));
    return day;
  });

  return (
    <section className="relative overflow-hidden rounded-[1.5rem] border-2 border-ink bg-tangerine p-5 text-ink shadow-[5px_5px_0_0_#0B0B0C]">
      <span className="pointer-events-none absolute -right-3 -top-5 text-6xl opacity-20">🔥</span>
      <div className="relative flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Flame className="h-4 w-4 text-ink" />
          <h2 className="text-sm font-bold">Streak</h2>
        </div>
        <span className="text-xs font-semibold text-ink/55">best {bestStreak}</span>
      </div>

      <div className="relative mt-4 flex items-end justify-between gap-1.5">
        {days.map((day) => {
          const key = dateKey(day);
          const isActive = active.has(key);
          const isToday = key === dateKey();
          return (
            <div key={key} className="flex flex-1 flex-col items-center gap-1.5">
              <span
                className={`grid h-8 w-8 place-items-center rounded-full border-2 text-[10px] font-bold ${
                  isActive
                    ? "border-ink bg-ink text-lime"
                    : isToday
                      ? "border-ink/50 bg-paper/50 text-ink/70"
                      : "border-ink/20 text-ink/35"
                }`}
              >
                {day.toLocaleDateString("en-IN", { weekday: "narrow" })}
              </span>
              <span className={`text-[9px] font-semibold ${isToday ? "text-ink" : "text-ink/35"}`}>
                {day.getDate()}
              </span>
            </div>
          );
        })}
      </div>

      <div className="relative mt-4 flex items-center gap-2 rounded-xl border border-ink/15 bg-paper/45 px-3 py-2 text-[11px] font-medium text-ink/60">
        <Snowflake className="h-3.5 w-3.5 shrink-0 text-ink/60" />
        {streakFreezes > 0
          ? `${streakFreezes} freeze ${streakFreezes === 1 ? "is" : "are"} ready. Miss one day, streak stays.`
          : lastFreezeAt
            ? `Freeze used on ${lastFreezeAt.slice(8, 10)}/${lastFreezeAt.slice(5, 7)}. Show up today.`
            : "No freeze left. One small session keeps it alive."}
      </div>

      <div className="relative mt-3 grid grid-cols-2 gap-2">
        <Link href="/app/focus" className="rounded-2xl border-2 border-ink bg-lime p-3 text-ink transition hover:-translate-y-0.5">
          <p className="mono-label text-ink/60">Quick boost</p>
          <p className="mt-1 text-sm font-bold text-ink">25 min focus</p>
          <p className="mt-1 text-[10px] font-medium text-ink/55">Phone door, dimaag on.</p>
        </Link>
        <Link href="/app/mistakes" className="rounded-2xl border-2 border-ink bg-paper p-3 text-ink transition hover:-translate-y-0.5">
          <p className="mono-label text-ink/60">Next win</p>
          <p className="mt-1 text-sm font-bold text-ink">Fix 1 mistake</p>
          <p className="mt-1 text-[10px] font-medium text-ink/55">Chhota kaam, bada impact.</p>
        </Link>
      </div>
    </section>
  );
}

export function PetCard() {
  const profile = useStore((state) => state.profile);
  const streak = useStore((state) => state.streak);
  const today = useStore((state) => state.today);
  const focusSessions = useStore((state) => state.focusSessions);
  const answeredToday = today.date === dateKey() ? today.answered : 0;
  const focusMinutesToday = focusSessions
    .filter((session) => dateKey(new Date(session.startedAt)) === dateKey())
    .reduce((sum, session) => sum + session.minutes, 0);
  const accessory =
    profile?.petAccessory && profile.petAccessory !== "auto"
      ? profile.petAccessory
      : petAccessoryFromActivity({
          focusMinutesToday,
          planDoneRatio: Math.min(answeredToday / 3, 1),
          streak,
          mistakesOpen: 0,
          lastMockScore: null,
        });

  const mood: PetMood =
    streak === 0 ? "sad" : answeredToday === 0 ? "sleepy" : answeredToday < 3 ? "idle" : "happy";
  const line =
    streak === 0
      ? "Pehla din. Career yahin se shuru."
      : answeredToday === 0
        ? "Aaj abhi shuru nahi kiya. Ek drill bas."
        : answeredToday < 3
          ? "Theek hai. Thoda aur."
          : "3 done. Kal ka raasta clear.";

  return (
    <section className="relative overflow-hidden rounded-[1.5rem] border-2 border-ink bg-berry p-5 text-ink shadow-[5px_5px_0_0_#0B0B0C]">
      <span className="pointer-events-none absolute -right-8 -top-8 text-7xl opacity-15">🐣</span>
      <div className="relative flex items-start justify-between gap-3">
        <div>
          <p className="mono-label text-ink/55">Your bhai</p>
          <h2 className="display mt-1 text-xl">{profile?.petName ?? "Bhai"}</h2>
        </div>
        <Link
          href="/app/pet"
          className="rounded-full border-2 border-ink/25 bg-paper/40 px-3 py-1 text-[11px] font-semibold text-ink/70 transition hover:border-ink hover:text-ink"
        >
          Customise
        </Link>
      </div>

      <div className="relative mt-2 flex items-center justify-center">
        <div className="absolute left-0 top-6 max-w-[130px] rounded-2xl rounded-bl-sm border-2 border-ink bg-paper px-3 py-2 text-xs font-medium leading-snug text-ink/75">
          {line}
        </div>
        <Pet mood={mood} color={profile?.petColor ?? "lime"} kind={profile?.petKind ?? "blob"} accessory={accessory} name={profile?.petName ?? "Bhai"} size={180} />
      </div>

      <Link
        href="/app/practice"
        className="mt-2 flex h-10 items-center justify-center gap-2 rounded-full border-2 border-ink bg-ink text-xs font-bold text-paper transition hover:brightness-110"
      >
        Feed me XP
        <ArrowRight className="h-3.5 w-3.5" />
      </Link>
    </section>
  );
}

export function ExamCountdown() {
  const profile = useStore((state) => state.profile);
  const exam = examBySlug(profile?.exam ?? "jee-main") ?? exams[0];
  const days = daysUntil(exam.date);

  return (
    <section className="relative flex flex-col justify-between overflow-hidden rounded-[1.5rem] border-2 border-ink bg-coral p-5 text-ink shadow-[5px_5px_0_0_#0B0B0C]">
      <span className="pointer-events-none absolute -right-3 -top-4 text-5xl opacity-20">⏳</span>
      <div className="relative flex items-start justify-between">
        <p className="mono-label text-ink/55">Countdown</p>
        <span className="rounded-full border-2 border-ink/25 bg-paper/45 px-2.5 py-1 text-[10px] font-bold text-ink/70">
          {exam.short}
        </span>
      </div>
      <div className="relative mt-4">
        <p className="display text-5xl leading-none text-ink">{days}</p>
        <p className="mt-1 text-xs font-semibold uppercase tracking-widest text-ink/55">days to {exam.name}</p>
      </div>
      <div className="relative mt-5 flex items-center justify-between border-t border-ink/20 pt-3 text-[11px]">
        <span className="font-medium text-ink/55">
          {new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric" }).format(
            new Date(exam.date),
          )}
        </span>
        <Link href="/app/plan" className="font-bold text-ink hover:underline">
          Open plan
        </Link>
      </div>
    </section>
  );
}

export function DeskStats() {
  const xp = useStore((state) => state.xp);
  const streak = useStore((state) => state.streak);
  const answered = useStore((state) => state.answered);
  const correct = useStore((state) => state.correct);
  const mistakesFixed = useStore((state) => state.mistakesFixed);
  const mocks = useStore((state) => state.mockResults);

  const stats = [
    { label: "XP", value: formatNumber(xp), sub: "earned, not bought", tone: "bg-paper" },
    { label: "Streak", value: `${streak}d`, sub: "current run", tone: "bg-lime" },
    { label: "Accuracy", value: `${percent(correct, answered)}%`, sub: `${answered} answered`, tone: "bg-tangerine" },
    { label: "Fixes", value: formatNumber(mistakesFixed), sub: `${mocks.length} mocks done`, tone: "bg-[#86c7d8]" },
  ];

  return (
    <section className="grid grid-cols-2 gap-2.5">
      {stats.map((stat) => (
        <div key={stat.label} className={cn("rounded-2xl border-2 border-ink/20 p-3.5 text-ink shadow-[3px_3px_0_0_#0B0B0C]", stat.tone)}>
          <p className="mono-label text-ink/50">{stat.label}</p>
          <p className="display mt-1.5 text-2xl">{stat.value}</p>
          <p className="mt-0.5 truncate text-[10px] text-ink/45">{stat.sub}</p>
        </div>
      ))}
    </section>
  );
}

export function WeakTopics() {
  const mistakes = useStore((state) => state.mistakes);

  const counts = mistakes.reduce<Record<string, number>>((acc, id) => {
    const question = questionById.get(id);
    if (question) acc[question.subject] = (acc[question.subject] ?? 0) + 1;
    return acc;
  }, {});
  const rows = Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3);
  const max = rows[0]?.[1] ?? 1;

  return (
    <section className="relative flex flex-col overflow-hidden rounded-[1.5rem] border-2 border-ink bg-mint p-5 text-ink shadow-[5px_5px_0_0_#0B0B0C]">
      <span className="pointer-events-none absolute -right-3 -top-4 text-5xl opacity-20">📊</span>
      <div className="relative flex items-start justify-between">
        <p className="mono-label text-ink/55">Weak spots</p>
        <Link href="/app/mistakes" className="text-[11px] font-semibold text-ink/60 hover:text-ink">
          Bank
        </Link>
      </div>

      {rows.length === 0 ? (
        <div className="relative flex flex-1 flex-col items-start justify-center py-4">
          <p className="text-sm font-semibold text-ink/70">No mistakes logged.</p>
          <p className="mt-1 text-xs font-medium text-ink/50">Abhi data nahi. Ek drill se pata chalega.</p>
          <Link
            href="/app/practice"
            className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-ink"
          >
            Find out <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
      ) : (
        <ul className="relative mt-4 space-y-3">
          {rows.map(([subject, count]) => (
            <li key={subject}>
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="text-ink/75">{subject}</span>
                <span className="text-ink/45">{count}</span>
              </div>
              <div className="mt-1.5 h-2 overflow-hidden rounded-full border border-ink/15 bg-paper/45">
                <div className="h-full rounded-full bg-ink" style={{ width: `${(count / max) * 100}%` }} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export function TodayPlan() {
  const planner = useStore((state) => state.planner);
  const togglePlanBlock = useStore((state) => state.togglePlanBlock);
  const today = planForToday(planner);

  if (!planner || !today) {
    return (
      <section className="relative overflow-hidden rounded-[1.5rem] border-2 border-ink bg-lime p-5 text-ink shadow-[5px_5px_0_0_#0B0B0C]">
        <span className="pointer-events-none absolute -right-3 -top-4 text-5xl opacity-20">🗓️</span>
        <p className="mono-label text-ink/55">Planner</p>
        <h2 className="display mt-1 text-2xl">Aaj ka plan?</h2>
        <p className="mt-2 text-sm font-medium text-ink/65">Banao pehle. Four questions, seven days, zero colour coding.</p>
        <Link href="/app/planner/setup" className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-ink">
          Build my planner <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </section>
    );
  }

  const done = today.blocks.filter((block) => block.done).length;
  const total = today.blocks.length;

  return (
    <section className="relative overflow-hidden rounded-[1.5rem] border-2 border-ink bg-lime p-5 text-ink shadow-[5px_5px_0_0_#0B0B0C] sm:p-6">
      <span className="pointer-events-none absolute -right-4 -top-6 text-7xl opacity-15">🗓️</span>
      <div className="relative flex items-start justify-between gap-3">
        <div>
          <p className="mono-label text-ink/55">Today's plan</p>
          <h2 className="display mt-1 text-2xl">{today.label} ka hisaab.</h2>
        </div>
        <span className="rounded-full border-2 border-ink/20 bg-paper/50 px-3 py-1 text-[11px] font-bold text-ink/70">
          {done}/{total} done
        </span>
      </div>
      <ul className="relative mt-4 space-y-2">
        {today.blocks.map((block) => (
          <li key={block.id} className="flex items-center gap-2.5 rounded-xl border border-ink/15 bg-paper/45 px-3 py-2.5">
            <button
              type="button"
              onClick={() => togglePlanBlock(today.id, block.id)}
              aria-label={`${block.done ? "Unmark" : "Mark"} ${block.title}`}
              className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border-2 transition ${
                block.done ? "border-ink bg-ink text-lime" : "border-ink/30 text-transparent hover:border-ink/60"
              }`}
            >
              <Check className="h-3 w-3" strokeWidth={3} />
            </button>
            <div className="min-w-0 flex-1">
              <p className={`truncate text-xs font-semibold ${block.done ? "text-ink/40 line-through" : "text-ink"}`}>
                {block.title}
              </p>
              <p className="text-[10px] font-medium text-ink/50">
                {block.minutes} min{block.subject ? ` · ${block.subject}` : ""}
              </p>
            </div>
            {block.href ? (
              <Link href={block.href} className="text-[10px] font-bold text-ink/65 hover:text-ink">
                open
              </Link>
            ) : null}
          </li>
        ))}
      </ul>
      <div className="relative mt-3 flex items-center justify-between border-t border-ink/15 pt-3">
        <span className="text-[10px] font-medium text-ink/45">{planner.source === "ai" ? "AI-edited plan" : "Your plan"}</span>
        <Link href="/app/planner" className="inline-flex items-center gap-1 text-[11px] font-bold text-ink">
          Full week <ArrowRight className="h-3 w-3" />
        </Link>
      </div>
    </section>
  );
}

