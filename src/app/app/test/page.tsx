import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Brain, FileText, Play, Skull, Timer } from "lucide-react";
import { MemeSticker } from "@/components/brand/meme-stickers";
import { MockHistory } from "@/components/test/mock-history";
import { ButtonLink } from "@/components/ui/button";
import { toneStyles, toneCycle } from "@/lib/accents";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Test Center",
  description: "Short drills, mistake re-tests and timed practice. No 3-hour papers until you can survive 10 minutes.",
};

const tests = [
  {
    title: "The 6-question drill",
    meta: "~6 minutes · mixed subjects",
    body: "A quick mixed set with instant explanations. The default first step.",
    href: "/app/practice",
    cta: "Start drill",
    icon: Play,
    live: true,
  },
  {
    title: "Mistake re-test",
    meta: "Self-paced · your own wrong answers",
    body: "The only test that matters. Re-answer what you got wrong until it stops being scary.",
    href: "/app/mistakes",
    cta: "Open bank",
    icon: Brain,
    live: true,
  },
  {
    title: "Timed mock",
    meta: "12–42 questions · strict timer",
    body: "JEE-style +4/−1 marking, a countdown that auto-submits, subject split and a full review after.",
    href: "/app/test/mock",
    cta: "Start a mock",
    icon: Timer,
    live: true,
  },
  {
    title: "Paper Mode",
    meta: "30–60 questions · section tabs",
    body: "A full paper feel: section switches, question palette, mark for review and one timer that does not pause.",
    href: "/app/test/paper",
    cta: "Open paper",
    icon: FileText,
    live: true,
  },
  {
    title: "Chapter Boss",
    meta: "One chapter · timed fight",
    body: "Correct answers damage the boss. Wrong answers cost lives. Clear the chapter or go back and study it.",
    href: "/app/boss",
    cta: "Fight a boss",
    icon: Skull,
    live: true,
  },
];

export default function TestCentrePage() {
  return (
    <div className="mx-auto max-w-4xl">
      <p className="mono-label text-lime">Test Center</p>
      <h1 className="display mt-2 text-4xl sm:text-5xl">Earn the right to a full mock.</h1>
      <p className="mt-3 max-w-xl text-sm leading-relaxed text-paper/50">
        A three-hour paper is useless if your attention dies at minute twelve. Start short, then go long.
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {tests.map((test, index) => {
          const Icon = test.icon;
          const tone = toneCycle[index % 5];
          const t = toneStyles[tone];
          return (
            <section
              key={test.title}
              className={cn("relative flex flex-col overflow-hidden rounded-[1.5rem] border-2 border-ink p-5 text-ink shadow-[5px_5px_0_0_#0B0B0C] transition hover:-translate-y-0.5 sm:p-6", t.bg)}
            >
              <div className="flex items-start justify-between gap-2">
                <span className="grid h-9 w-9 place-items-center rounded-xl border-2 border-ink/25 bg-paper/50 text-ink">
                  <Icon className="h-4 w-4" />
                </span>
                <span className="mono-label text-right text-ink/55">{test.meta}</span>
              </div>
              <h2 className="mt-5 text-lg font-bold">{test.title}</h2>
              <p className="mt-2 flex-1 text-sm font-medium leading-relaxed text-ink/65">{test.body}</p>
              <Link
                href={test.href}
                className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-ink hover:gap-2.5"
              >
                {test.cta} <ArrowRight className="h-4 w-4" />
              </Link>
            </section>
          );
        })}
      </div>

      <section className="mt-8 ink-card p-5 sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="mono-label text-paper/35">Your last mocks</p>
            <p className="mt-1 text-xs text-paper/40">Scores are for you. No comparison, no public board.</p>
          </div>
          <MemeSticker art="clock" rotate={4} className="h-12 w-12" />
        </div>
        <div className="mt-4">
          <MockHistory />
        </div>
      </section>

      <section className="mt-8 ink-card p-5 sm:p-6">
        <p className="mono-label text-paper/35">Before you start</p>
        <ul className="mt-4 grid gap-2 text-sm text-paper/55 sm:grid-cols-2">
          <li>· Phone face down, not on silent.</li>
          <li>· One rough sheet, one pen. No tabs.</li>
          <li>· Timer visible. Pause is cheating.</li>
          <li>· Review for 5 minutes after. Non-negotiable.</li>
        </ul>
        <ButtonLink href="/app/practice" size="md" className="mt-6">
          Start the 6-question drill <ArrowRight className="h-4 w-4" />
        </ButtonLink>
      </section>
    </div>
  );
}
