"use client";

import Link from "next/link";
import { ArrowRight, Zap } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { PageLoader } from "@/components/ui/page-loader";
import {
  CareerAnchor,
  DeskStats,
  LastLecture,
  PetCard,
  StarterQuest,
  StreakStrip,
  StudyShelf,
  TodayMissions,
  TodayPlan,
  WeakTopics,
} from "@/components/app/desk-widgets";
import { MemeDrop } from "@/components/app/meme-drop";
import { BetaNote } from "@/components/app/beta-note";
import { FeatureDeck } from "@/components/app/feature-deck";
import { useMounted } from "@/lib/use-mounted";
import { useStore } from "@/lib/store";
import { firstName, timeGreeting } from "@/lib/utils";

function Skeleton() {
  return <PageLoader label="Desk khul raha hai" />;
}

export default function DeskPage() {
  const mounted = useMounted();
  const profile = useStore((state) => state.profile);

  if (!mounted) return <Skeleton />;

  const name = firstName(profile?.name);

  return (
    <div className="mx-auto max-w-6xl">
      <BetaNote />
      <div className="relative mt-1 flex flex-col gap-5 overflow-hidden rounded-[1.75rem] border-2 border-ink/15 bg-gradient-to-br from-lime/15 via-berry/10 to-tangerine/15 px-5 py-6 sm:flex-row sm:items-end sm:justify-between sm:px-7">
        <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-berry/25 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 left-10 h-44 w-44 rounded-full bg-tangerine/20 blur-3xl" />
        <div className="relative">
          <p className="mono-label text-lime">{timeGreeting()}</p>
          <h1 className="display mt-2 text-4xl text-balance sm:text-5xl">
            Chal, <span className="text-gradient">{name}.</span> Aaj ka step kal ka option hai.
          </h1>
          <p className="mt-3 max-w-lg text-sm leading-relaxed text-paper/55">
            Career banaane ka raasta bada nahi hota. Teen kaam, 25 minute, aur kal ka pehla question pehle se ready.
          </p>
        </div>
        <ButtonLink href="/app/practice" size="md" className="relative shrink-0">
          Start today's 3
          <ArrowRight className="h-4 w-4" />
        </ButtonLink>
      </div>

      {!profile ? (
        <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-lime/30 bg-lime/5 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-paper/70">
            <span className="font-semibold text-lime">Demo mode.</span> Your pet has no name and your exam is
            JEE Main by default.
          </p>
          <Link href="/onboarding" className="inline-flex items-center gap-1 text-sm font-semibold text-lime">
            Set up my desk <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      ) : null}

      <div className="mt-6">
        <CareerAnchor />
      </div>

      <div className="mt-5">
        <StarterQuest />
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-5">
          <TodayPlan />
          <StudyShelf />
          <TodayMissions />
          <LastLecture />
          <WeakTopics />
          <Link
            href="/app/practice"
            className="group flex items-center justify-between gap-4 rounded-[1.5rem] bg-lime px-5 py-4 text-ink transition hover:brightness-105"
          >
            <span className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-full bg-ink text-lime">
                <Zap className="h-5 w-5" />
              </span>
              <span>
                <span className="block text-sm font-semibold">No time? 60-second drill.</span>
                <span className="block text-xs text-ink/55">Five questions. Ek clear reason: accuracy.</span>
              </span>
            </span>
            <ArrowRight className="h-5 w-5 transition group-hover:translate-x-1" />
          </Link>
        </div>

        <div className="space-y-5">
          <PetCard />
          <DeskStats />
          <MemeDrop />
          <StreakStrip />
        </div>
      </div>

      <FeatureDeck />
    </div>
  );
}
