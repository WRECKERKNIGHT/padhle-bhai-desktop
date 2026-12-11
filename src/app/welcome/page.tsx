"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  Brain,
  CalendarDays,
  ClipboardList,
  GraduationCap,
  Heart,
  Home,
  NotebookPen,
  Play,
  Scale,
  Swords,
  Timer,
  Users,
  Video,
  Wand2,
} from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { Pet } from "@/components/pet/pet";
import { Button } from "@/components/ui/button";
import { useStore } from "@/lib/store";
import { useMounted } from "@/lib/use-mounted";
import { cn } from "@/lib/utils";

type Slide = {
  kicker: string;
  title: string;
  body: string;
  icon: typeof Home;
  accent: string;
  points: string[];
  shot?: string;
  shotLabel?: string;
  shotAlt?: string;
};

const slides: Slide[] = [
  {
    kicker: "The Desk",
    title: "Sab kuch ek screen pe.",
    body: "Your streak, today's plan, weak topics and the one button that tells you what to do next. No dashboard maze.",
    icon: Home,
    accent: "lime",
    points: ["Today's plan at a glance", "Streak + XP without the noise", "One clear next action"],
    shot: "/tour/home.png",
    shotLabel: "padhle.app",
    shotAlt: "PADHLE MITTAR home page showing the desk preview and daily plan",
  },
  {
    kicker: "Planner",
    title: "A plan that fits your real day.",
    body: "Built from your exam, weak subjects and honest study time. Every block is editable, so the plan bends instead of breaking.",
    icon: CalendarDays,
    accent: "tangerine",
    points: ["7-day blocks generated for you", "Weak subjects get extra minutes", "Edit, tick or delete any block"],
  },
  {
    kicker: "Practice + Mistake Bank",
    title: "Galtiyan yaad rehti hain.",
    body: "Practice by subject, topic or difficulty. Every wrong answer lands in the Mistake Bank until you fix it twice.",
    icon: Brain,
    accent: "butter",
    points: ["Practice sets that match your exam", "Wrong answers become a fix list", "Track attempts and accuracy"],
  },
  {
    kicker: "Test Center + Analytics",
    title: "Mock do. Phir sach dekho.",
    body: "Timed mocks with subject breakdowns. Analytics shows accuracy, speed and where marks are leaking.",
    icon: BarChart3,
    accent: "lime",
    points: ["Full and subject-wise mocks", "Score + accuracy trends", "Spot weak chapters fast"],
  },
  {
    kicker: "Notes + Lectures",
    title: "Sunna aur likhna, dono.",
    body: "Keep lecture progress and revision notes in one place. Mark a lecture done and it feeds your planner.",
    icon: NotebookPen,
    accent: "tangerine",
    points: ["Lecture progress tracking", "Quick revision notes", "Linked to your syllabus"],
    shot: "/tour/chapter.png",
    shotLabel: "Physics · Kinematics",
    shotAlt: "Chapter reader with notes, visuals and revision blocks",
  },
  {
    kicker: "Focus + What Now?",
    title: "Focus ek timer se aage.",
    body: "Start a focus session, protect the block, and when you freeze, What Now? picks the next task for you.",
    icon: Timer,
    accent: "butter",
    points: ["Distraction-free focus timer", "Session history and streaks", "A decision when you're stuck"],
  },
  {
    kicker: "Exam Tools",
    title: "Syllabus se PYQ tak.",
    body: "Syllabus status, weightage, previous-year questions, Doubt Solver and Lens. The full exam toolkit, one click away.",
    icon: GraduationCap,
    accent: "lime",
    points: ["Syllabus + weightage maps", "PYQ lab by year and topic", "Doubt Solver and Lens"],
    shot: "/tour/exams.png",
    shotLabel: "Exam library",
    shotAlt: "Exam library listing JEE, NEET, CUET and CBSE study tracks",
  },
  {
    kicker: "Pet + Battle + ADDA",
    title: "Akela padhna boring hai.",
    body: "Your Bhai grows with your streak. Battle a friend 1v1 or check into ADDA with your squad. Padhai, but with people.",
    icon: Heart,
    accent: "tangerine",
    points: ["A pet that reacts to your grind", "1v1 quiz battles", "Squad check-ins and sessions"],
  },
];

const accentStyles = {
  lime: "bg-lime/12 text-lime border-lime/25",
  tangerine: "bg-tangerine/12 text-tangerine border-tangerine/25",
  butter: "bg-butter/12 text-butter border-butter/25",
};

const visualItems: Record<number, { label: string; icon: typeof Home }[]> = {
  0: [
    { label: "Streak 12 days", icon: Timer },
    { label: "Today: Physics · Kinematics", icon: CalendarDays },
    { label: "Weakest: Organic Chemistry", icon: Brain },
  ],
  1: [
    { label: "Mon · Physics 45m", icon: CalendarDays },
    { label: "Tue · Chemistry 30m", icon: CalendarDays },
    { label: "Wed · Mock + fix 60m", icon: Play },
  ],
  2: [
    { label: "12 attempted", icon: Play },
    { label: "9 correct", icon: Brain },
    { label: "3 in Mistake Bank", icon: ClipboardList },
  ],
  3: [
    { label: "Mock score 142 / 300", icon: BarChart3 },
    { label: "Accuracy 68%", icon: GraduationCap },
    { label: "Physics needs work", icon: Scale },
  ],
  4: [
    { label: "Rotational Motion · done", icon: Video },
    { label: "Revise: Thermodynamics", icon: NotebookPen },
    { label: "3 new notes this week", icon: ClipboardList },
  ],
  5: [
    { label: "Focus 25:00", icon: Timer },
    { label: "What Now? → PYQ set", icon: Wand2 },
    { label: "Session saved", icon: Brain },
  ],
  6: [
    { label: "Syllabus 62% done", icon: ClipboardList },
    { label: "High weightage: Calculus", icon: Scale },
    { label: "PYQ 2024 ready", icon: GraduationCap },
  ],
  7: [
    { label: "Bhai is happy", icon: Heart },
    { label: "Battle invite sent", icon: Swords },
    { label: "ADDA check-in done", icon: Users },
  ],
};

export default function WelcomePage() {
  const router = useRouter();
  const mounted = useMounted();
  const profile = useStore((state) => state.profile);
  const planner = useStore((state) => state.planner);
  const completeTour = useStore((state) => state.completeTour);
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (!mounted) return;
    if (!profile) {
      router.replace("/start");
      return;
    }
    if (!planner) router.replace("/onboarding?phase=planner");
  }, [mounted, planner, profile, router]);

  function finish() {
    completeTour();
    router.push("/app");
  }

  if (!mounted) {
    return (
      <div className="grid min-h-dvh place-items-center">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-paper/15 border-t-lime" />
      </div>
    );
  }

  const slide = slides[step];
  const Icon = slide.icon;
  const items = visualItems[step] ?? [];

  return (
    <div className="relative flex min-h-dvh flex-col overflow-hidden bg-ink">
      <div className="pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full bg-lime/10 blur-[90px]" />
      <div className="pointer-events-none absolute -right-24 bottom-0 h-80 w-80 rounded-full bg-tangerine/10 blur-[110px]" />

      <header className="relative z-10 container-bhai flex h-16 items-center justify-between">
        <Link href="/" aria-label="PADHLE MITTAR home">
          <Logo />
        </Link>
        <button type="button" onClick={finish} className="text-xs text-paper/40 transition hover:text-paper">
          Skip tour
        </button>
      </header>

      <main id="main" className="relative z-10 container-bhai flex flex-1 items-center justify-center pb-10">
        <div className="w-full max-w-5xl">
          <div className="mb-5 flex items-center justify-center gap-1.5">
            {slides.map((item, index) => (
              <button
                key={item.kicker}
                type="button"
                onClick={() => setStep(index)}
                aria-label={`Go to ${item.kicker}`}
                aria-current={index === step}
                className={cn(
                  "h-1 rounded-full transition-all",
                  index === step ? "w-8 bg-lime" : "w-3 bg-paper/15 hover:bg-paper/30",
                )}
              />
            ))}
          </div>

          <div className="ink-card overflow-hidden">
            <div className="grid items-stretch lg:grid-cols-[1.05fr_0.95fr]">
              <div className="p-6 sm:p-9">
                <span
                  className={cn(
                    "inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[11px] font-semibold",
                    accentStyles[slide.accent as keyof typeof accentStyles],
                  )}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {slide.kicker}
                </span>

                <h1 className="display mt-5 text-3xl leading-tight sm:text-5xl">{slide.title}</h1>
                <p className="mt-4 max-w-md text-sm leading-relaxed text-paper/50">{slide.body}</p>

                <ul className="mt-6 space-y-2.5">
                  {slide.points.map((point) => (
                    <li key={point} className="flex items-start gap-2.5 text-xs text-paper/60">
                      <span className="mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full bg-lime/15 text-lime">
                        <ArrowRight className="h-2.5 w-2.5" />
                      </span>
                      {point}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="relative border-t border-line bg-ink-2 p-6 sm:p-9 lg:border-l lg:border-t-0">
                <div className="absolute right-5 top-5 hidden h-16 w-16 rounded-full border border-line sm:block" />
                <p className="mono-label text-paper/25">What it looks like</p>
                {slide.shot ? (
                  <div className="mt-5 overflow-hidden rounded-2xl border border-line bg-ink">
                    <div className="flex items-center gap-1.5 border-b border-line px-3 py-2">
                      <span className="h-1.5 w-1.5 rounded-full bg-coral/70" />
                      <span className="h-1.5 w-1.5 rounded-full bg-butter/70" />
                      <span className="h-1.5 w-1.5 rounded-full bg-lime/70" />
                      <span className="ml-2 truncate text-[10px] text-paper/30">{slide.shotLabel}</span>
                    </div>
                    <div className="relative aspect-[16/10]">
                      <Image
                        src={slide.shot}
                        alt={slide.shotAlt ?? ""}
                        fill
                        sizes="(min-width: 1024px) 460px, 100vw"
                        className="object-cover object-top"
                        priority={step === 0}
                      />
                    </div>
                  </div>
                ) : (
                  <div className="mt-5 space-y-2.5">
                    {items.map((item) => {
                      const ItemIcon = item.icon;
                      return (
                        <div
                          key={item.label}
                          className="flex items-center gap-3 rounded-2xl border border-line bg-ink px-4 py-3.5"
                        >
                          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-paper/5 text-lime">
                            <ItemIcon className="h-4 w-4" />
                          </span>
                          <span className="text-xs text-paper/70">{item.label}</span>
                        </div>
                      );
                    })}
                  </div>
                )}

                {step === 7 ? (
                  <div className="mt-5 flex items-end justify-center rounded-2xl border border-line bg-ink pb-0 pt-4">
                    <Pet
                      mood="happy"
                      color={profile?.petColor ?? "lime"}
                      kind={profile?.petKind ?? "blob"}
                      accessory={profile?.petAccessory ?? "auto"}
                      name={profile?.petName ?? "Bhai"}
                      size={140}
                      float={false}
                    />
                  </div>
                ) : (
                  <div className="mt-5 rounded-2xl border border-dashed border-line px-4 py-5 text-center">
                    <p className="text-[11px] text-paper/30">
                      {step + 1} of {slides.length} · this is your workspace, not a demo
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="mt-5 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setStep((current) => Math.max(0, current - 1))}
              disabled={step === 0}
              className="inline-flex items-center gap-1.5 text-xs text-paper/40 transition hover:text-paper disabled:opacity-0"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back
            </button>

            <p className="hidden text-[11px] text-paper/25 sm:block">
              You can replay this tour from Account anytime.
            </p>

            {step < slides.length - 1 ? (
              <Button onClick={() => setStep((current) => current + 1)} size="md">
                Next
                <ArrowRight className="h-4 w-4" />
              </Button>
            ) : (
              <Button onClick={finish} size="md">
                Start my desk
                <ArrowRight className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
