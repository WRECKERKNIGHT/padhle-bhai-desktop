"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, Flame, Gem, Lock, Sparkles, Timer, Trophy, Zap } from "lucide-react";
import { ProfileAvatar } from "@/components/profile/profile-avatar";
import { Button, ButtonLink } from "@/components/ui/button";
import { profileEffects } from "@/lib/profile-data";
import { useStore } from "@/lib/store";
import type { Profile, ProfileEffect } from "@/lib/types";
import { useMounted } from "@/lib/use-mounted";
import { cn, formatNumber } from "@/lib/utils";

export default function ShopPage() {
  const mounted = useMounted();
  const coins = useStore((state) => state.coins);
  const xp = useStore((state) => state.xp);
  const profile = useStore((state) => state.profile);
  const buyEffect = useStore((state) => state.buyEffect);
  const equipEffect = useStore((state) => state.equipEffect);
  const [notice, setNotice] = useState<{ id: string; text: string; ok: boolean } | null>(null);

  if (!mounted) {
    return (
      <div className="mx-auto max-w-5xl animate-pulse space-y-5">
        <div className="h-3 w-24 rounded-full bg-paper/10" />
        <div className="h-14 w-80 rounded-2xl bg-paper/10" />
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="h-64 rounded-3xl bg-paper/5" />
          <div className="h-64 rounded-3xl bg-paper/5" />
        </div>
      </div>
    );
  }

  const owned = new Set<ProfileEffect>(profile?.ownedEffects ?? ["none"]);
  const equipped = profile?.equippedEffect ?? "none";
  const baseProfile: Profile = profile ?? {
    name: "Bhai",
    klass: "",
    exam: "jee-main",
    attemptYear: "2027",
    level: "Just starting",
    petName: "Bhai",
    petColor: "lime",
  };

  function handleBuy(id: ProfileEffect) {
    const ok = buyEffect(id);
    setNotice({ id, text: ok ? "Effect unlocked aur lag bhi gaya." : "Credits kam hain ya pehle se hai.", ok });
    window.setTimeout(() => setNotice(null), 2200);
  }

  function handleEquip(id: ProfileEffect) {
    equipEffect(id);
    setNotice({ id, text: "Effect lag gaya.", ok: true });
    window.setTimeout(() => setNotice(null), 1800);
  }

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mono-label text-lime">The shop</p>
          <h1 className="display mt-2 text-4xl sm:text-5xl">Spend your grind.</h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-paper/50">
            XP progress dikhata hai, credits kharch hote hain. Dono alag alag milte hain — answer, focus, mock, boss
            aur battles se.
          </p>
        </div>
        <div className="flex gap-2">
          <span className="flex h-11 items-center gap-2 rounded-full border border-lime/30 bg-lime/10 px-4 text-sm font-semibold text-lime">
            <Gem className="h-4 w-4" /> {formatNumber(coins)} credits
          </span>
          <span className="flex h-11 items-center gap-2 rounded-full border border-line bg-ink-2 px-4 text-sm font-medium text-paper/60">
            <Zap className="h-4 w-4 text-lime" /> {formatNumber(xp)} XP
          </span>
        </div>
      </div>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { icon: Zap, label: "Answers", detail: "5 credits per correct answer", href: "/app/practice" },
          { icon: Timer, label: "Focus", detail: "1 credit per 5 focused minutes", href: "/app/focus" },
          { icon: Trophy, label: "Mocks", detail: "Up to 25 credits per mock", href: "/app/mock" },
          { icon: Flame, label: "Boss + battles", detail: "Win more, earn more", href: "/app/boss" },
        ].map((item) => (
          <Link
            key={item.label}
            href={item.href}
            className="group rounded-2xl border border-line bg-ink-2/60 p-4 transition hover:-translate-y-0.5 hover:border-lime/40"
          >
            <item.icon className="h-4 w-4 text-lime" />
            <p className="mt-3 text-sm font-semibold text-paper">{item.label}</p>
            <p className="mt-1 text-[11px] leading-relaxed text-paper/40">{item.detail}</p>
            <span className="mt-2 inline-flex items-center gap-1 text-[10px] font-semibold text-lime opacity-0 transition group-hover:opacity-100">
              Go <ArrowRight className="h-3 w-3" />
            </span>
          </Link>
        ))}
      </section>

      <section>
        <div className="flex items-end justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold">Profile effects</h2>
            <p className="mt-1 text-xs text-paper/40">Purely cosmetic. Zero power, full flex.</p>
          </div>
          <ButtonLink href="/app/profile" variant="ghost" size="sm">
            Edit profile <ArrowRight className="h-3.5 w-3.5" />
          </ButtonLink>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {profileEffects.map((effect) => {
            const isOwned = owned.has(effect.id) || effect.price === 0;
            const isEquipped = equipped === effect.id;
            const previewProfile: Profile = { ...baseProfile, equippedEffect: effect.id };
            return (
              <article
                key={effect.id}
                className={cn(
                  "relative overflow-hidden rounded-[1.5rem] border bg-ink-2/60 p-5 transition",
                  isEquipped ? "border-lime/60 shadow-[0_0_0_1px_rgba(190,255,80,0.18)]" : "border-line hover:border-paper/25",
                )}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-lg font-semibold">{effect.label}</p>
                    <p className="mt-1 text-xs text-paper/45">{effect.detail}</p>
                  </div>
                  <span
                    className={cn(
                      "rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider",
                      isOwned ? "border-lime/30 bg-lime/10 text-lime" : "border-line text-paper/45",
                    )}
                  >
                    {isOwned ? "Owned" : `${effect.price} credits`}
                  </span>
                </div>

                <div className="mt-6 grid place-items-center rounded-2xl border border-line bg-ink py-7">
                  <ProfileAvatar profile={previewProfile} size={78} />
                </div>

                <div className="mt-5 flex items-center gap-2">
                  {isOwned ? (
                    <Button
                      onClick={() => handleEquip(effect.id)}
                      variant={isEquipped ? "outline" : "primary"}
                      size="sm"
                      className="flex-1"
                      disabled={isEquipped}
                    >
                      {isEquipped ? <><Check className="h-3.5 w-3.5" /> Equipped</> : "Equip"}
                    </Button>
                  ) : (
                    <Button
                      onClick={() => handleBuy(effect.id)}
                      size="sm"
                      className="flex-1"
                      disabled={coins < effect.price}
                    >
                      {coins < effect.price ? <Lock className="h-3.5 w-3.5" /> : <Gem className="h-3.5 w-3.5" />}
                      {coins < effect.price ? "Need credits" : "Unlock"}
                    </Button>
                  )}
                </div>
                {notice?.id === effect.id ? (
                  <p
                    role="status"
                    className={cn("mt-3 text-center text-[11px]", notice.ok ? "text-lime" : "text-tangerine")}
                  >
                    {notice.text}
                  </p>
                ) : null}
              </article>
            );
          })}
        </div>
      </section>

      <section className="flex flex-col items-start gap-3 rounded-[1.5rem] border border-dashed border-line bg-ink-2/40 p-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-lime/10 text-lime">
            <Sparkles className="h-5 w-5" />
          </span>
          <div>
            <p className="text-sm font-semibold">More drops aate rahenge.</p>
            <p className="mt-0.5 text-xs text-paper/40">Next: badges, name tags aur profile stickers.</p>
          </div>
        </div>
        <ButtonLink href="/app/profile" variant="outline" size="sm">
          Back to profile <ArrowRight className="h-3.5 w-3.5" />
        </ButtonLink>
      </section>
    </div>
  );
}
