"use client";

import Link from "next/link";
import { Suspense } from "react";
import { Bell, Flame, Gauge, Gem, Zap } from "lucide-react";
import { MobileDrawer } from "@/components/app/mobile-drawer";
import { Logo } from "@/components/brand/logo";
import { ProfileAvatar } from "@/components/profile/profile-avatar";
import { useStore } from "@/lib/store";
import { useMounted } from "@/lib/use-mounted";
import { formatNumber } from "@/lib/utils";

export function Topbar() {
  const mounted = useMounted();
  const profile = useStore((state) => state.profile);
  const streak = useStore((state) => state.streak);
  const xp = useStore((state) => state.xp);
  const coins = useStore((state) => state.coins);
  const rating = useStore((state) => state.rating);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-ink pt-[env(safe-area-inset-top)] select-none">
      <div className="flex h-14 items-center justify-between gap-3 px-4 sm:px-6 lg:px-10">
        <div className="flex items-center gap-3">
          <Suspense fallback={<div className="h-9 w-9 lg:hidden" aria-hidden="true" />}>
            <MobileDrawer />
          </Suspense>
          <Link href="/app" className="lg:hidden" aria-label="The Desk">
            <Logo markClassName="h-8 w-8" />
          </Link>
          <div className="hidden lg:block">
            <p className="text-sm font-medium text-paper/80">
              {mounted && profile ? profile.name.split(" ")[0] : "Bhai"}
              {mounted && profile?.deskTitle ? <span className="ml-2 text-[10px] text-lime">{profile.deskTitle}</span> : null}
              <span className="text-paper/30"> / </span>
              <span className="text-paper/40">The Desk</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/app/notifications"
            aria-label="Notifications"
            className="relative grid h-8 w-8 place-items-center rounded-full border border-line bg-ink-2 text-paper/55 transition hover:border-lime hover:text-lime"
          >
            <Bell className="h-3.5 w-3.5" />
            <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-berry" aria-hidden="true" />
          </Link>
          <span className="flex h-8 items-center gap-1.5 rounded-full border-2 border-ink bg-lime px-3 text-xs font-bold text-ink shadow-[2px_2px_0_0_#0B0B0C]">
            <Flame className="h-3.5 w-3.5 text-ink" />
            {mounted ? streak : 0}
          </span>
          <span className="flex h-8 items-center gap-1.5 rounded-full border-2 border-ink bg-sky px-3 text-xs font-bold text-ink shadow-[2px_2px_0_0_#0B0B0C]">
            <Zap className="h-3.5 w-3.5 text-ink" />
            {mounted ? formatNumber(xp) : "0"} XP
          </span>
          <Link href="/app/analytics" className="hidden h-8 items-center gap-1.5 rounded-full border-2 border-ink bg-berry px-3 text-xs font-bold text-ink shadow-[2px_2px_0_0_#0B0B0C] md:flex">
            <Gauge className="h-3.5 w-3.5 text-ink" />
            {mounted ? formatNumber(rating) : "0"} rating
          </Link>
          <span className="hidden h-8 items-center gap-1.5 rounded-full border-2 border-ink bg-butter px-3 text-xs font-bold text-ink shadow-[2px_2px_0_0_#0B0B0C] sm:flex">
            <Gem className="h-3.5 w-3.5 text-ink" />
            {mounted ? formatNumber(coins) : "0"}
          </span>
          <Link href="/app/profile" className="rounded-full" aria-label="Your profile">
            <ProfileAvatar profile={mounted ? profile : null} size={32} showStatus />
          </Link>
        </div>
      </div>
    </header>
  );
}
