"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, Flame, Gauge, Gem, Lock, Sparkles, Target, Timer, Trophy, Zap } from "lucide-react";
import { ProfileAvatar } from "@/components/profile/profile-avatar";
import { Button, ButtonLink } from "@/components/ui/button";
import { profileEffects } from "@/lib/profile-data";
import { ratingPerDifficulty, ratingStats } from "@/lib/rating";
import { useStore } from "@/lib/store";
import type { Profile, ProfileEffect } from "@/lib/types";
import { focusAuras, upgradeCatalog, type UpgradeId } from "@/lib/upgrades";
import { useMounted } from "@/lib/use-mounted";
import { cn, formatNumber } from "@/lib/utils";

function UpgradePreview({ id }: { id: UpgradeId }) {
  if (id === "spotlight") {
    return (
      <div className="relative grid h-32 place-items-center overflow-hidden rounded-2xl border border-line bg-ink">
        <div className="absolute inset-0 opacity-30 [background-image:radial-gradient(circle_at_1px_1px,#F2EDE4_1px,transparent_0)] [background-size:18px_18px]" />
        <div className="relative flex gap-2">
          {[0, 1, 2, 3].map((item) => (
            <span
              key={item}
              className={cn(
                "h-3 w-3 rounded-full border border-ink/30",
                item === 1 ? "h-6 w-6 bg-lime shadow-[0_0_24px_rgba(215,255,62,0.8)]" : "bg-paper/20",
              )}
            />
          ))}
        </div>
        <span className="absolute bottom-2 left-3 font-mono text-[9px] uppercase tracking-widest text-lime">
          topic locked
        </span>
      </div>
    );
  }

  if (id === "focus-aura") {
    return (
      <div className="grid h-32 grid-cols-2 gap-2 rounded-2xl border border-line bg-ink p-3">
        {focusAuras.map((aura, index) => (
          <div key={aura.id} className={cn("relative overflow-hidden rounded-xl border border-line", aura.shell)}>
            <div className={cn("absolute inset-0 bg-gradient-to-br", aura.glow)} />
            <span className="relative flex h-full items-center justify-center font-mono text-[9px] uppercase tracking-widest text-paper/50">
              {aura.label} {index === 0 ? "ready" : ""}
            </span>
          </div>
        ))}
      </div>
    );
  }

  if (id === "coach-cards") {
    return (
      <div className="flex h-32 flex-col justify-center gap-2 rounded-2xl border border-line bg-ink p-3">
        {["Concept, then example", "Fastest clean method", "Where can I slip?"].map((line, index) => (
          <div
            key={line}
            className={cn(
              "flex items-center justify-between rounded-lg border px-3 py-2 text-[10px]",
              index === 0 ? "border-lime/40 bg-lime/10 text-lime" : "border-line text-paper/40",
            )}
          >
            {line}
            <ArrowRight className="h-3 w-3" />
          </div>
        ))}
      </div>
    );
  }

  if (id === "rewind") {
    return (
      <div className="relative grid h-32 place-items-center overflow-hidden rounded-2xl border border-line bg-ink">
        <div className="absolute h-24 w-24 rounded-full border border-dashed border-lime/40 motion-safe:animate-spin [animation-duration:8s]" />
        <div className="grid h-14 w-14 place-items-center rounded-full border border-lime/40 bg-lime/10 text-lime">
          <ArrowRight className="h-6 w-6 -rotate-90" />
        </div>
        <span className="absolute bottom-2 font-mono text-[9px] uppercase tracking-widest text-lime">one more run</span>
      </div>
    );
  }

  if (id === "nameplate") {
    return (
      <div className="grid h-32 place-items-center rounded-2xl border border-line bg-ink p-3">
        <div className="w-full rounded-xl border border-lime/40 bg-gradient-to-r from-lime/15 to-transparent p-3">
          <p className="font-mono text-[9px] uppercase tracking-widest text-paper/35">Desk badge</p>
          <p className="display mt-1 text-xl text-lime">Night Shift Topper</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative grid h-32 place-items-center overflow-hidden rounded-2xl border border-line bg-ink">
      <div className="absolute left-1/2 h-2 w-2 -translate-x-32 rounded-full bg-lime motion-safe:animate-ping" />
      <div className="relative grid h-16 w-16 place-items-center rounded-full bg-tangerine/20">
        <Sparkles className="h-7 w-7 text-tangerine" />
      </div>
      <span className="absolute bottom-2 font-mono text-[9px] uppercase tracking-widest text-tangerine">
        focus trail armed
      </span>
    </div>
  );
}

export default function ShopPage() {
  const mounted = useMounted();
  const coins = useStore((state) => state.coins);
  const xp = useStore((state) => state.xp);
  const rating = useStore((state) => state.rating);
  const profile = useStore((state) => state.profile);
  const answerLog = useStore((state) => state.answerLog);
  const ownedUpgrades = useStore((state) => state.ownedUpgrades);
  const focusAura = useStore((state) => state.focusAura);
  const spotlightCharges = useStore((state) => state.spotlightCharges);
  const spotlight = useStore((state) => state.spotlight);
  const rewindTokens = useStore((state) => state.rewindTokens);
  const buyEffect = useStore((state) => state.buyEffect);
  const equipEffect = useStore((state) => state.equipEffect);
  const buyUpgrade = useStore((state) => state.buyUpgrade);
  const setFocusAura = useStore((state) => state.setFocusAura);
  const setDeskTitle = useStore((state) => state.setDeskTitle);
  const activateSpotlight = useStore((state) => state.activateSpotlight);
  const updateProfile = useStore((state) => state.updateProfile);

  const [notice, setNotice] = useState<{ id: string; text: string; ok: boolean } | null>(null);
  const [spotlightTopic, setSpotlightTopic] = useState("");
  const [deskTitle, setDeskTitleInput] = useState("");

  function notify(id: string, text: string, ok: boolean) {
    setNotice({ id, text, ok });
    window.setTimeout(() => setNotice(null), 2400);
  }

  function handleBuyUpgrade(id: UpgradeId) {
    const ok = buyUpgrade(id);
    notify(id, ok ? "Upgrade unlocked. Use it below." : "Credits kam hain ya pehle se hai.", ok);
  }

  function handleBuyEffect(id: ProfileEffect) {
    const ok = buyEffect(id);
    notify(`effect-${id}`, ok ? "Effect unlocked aur lag bhi gaya." : "Credits kam hain ya pehle se hai.", ok);
  }

  function handleEquipEffect(id: ProfileEffect) {
    equipEffect(id);
    notify(`effect-${id}`, "Effect lag gaya.", true);
  }

  function handleSpotlight() {
    const ok = activateSpotlight(spotlightTopic);
    notify(
      "spotlight",
      ok ? "Spotlight set. Agle 5 questions isi topic se." : "Topic likho aur charge available hona chahiye.",
      ok,
    );
    if (ok) setSpotlightTopic("");
  }

  function handleAura(id: (typeof focusAuras)[number]["id"]) {
    const ok = setFocusAura(id);
    notify("focus-aura", ok ? "Focus aura badal gaya." : "Ye aura abhi locked hai.", ok);
  }

  function handleDeskTitle() {
    if (!profile) {
      notify("nameplate", "Pehle profile bana lo.", false);
      return;
    }
    setDeskTitle(deskTitle);
    notify("nameplate", "Nameplate forge ho gaya.", true);
  }

  function handleComet() {
    updateProfile({ petKind: "comet", petAccessory: "aura" });
    notify("pet-comet", "Comet trail equipped. Focus khatam kar ke dekho.", true);
  }

  if (!mounted) {
    return (
      <div className="mx-auto max-w-5xl animate-pulse space-y-5">
        <div className="h-3 w-28 rounded-full bg-paper/10" />
        <div className="h-14 w-80 rounded-2xl bg-paper/10" />
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="h-64 rounded-3xl bg-paper/5" />
          <div className="h-64 rounded-3xl bg-paper/5" />
        </div>
      </div>
    );
  }

  const owned = new Set<ProfileEffect>(profile?.ownedEffects ?? ["none"]);
  const effectsOwned = new Set(ownedUpgrades);
  const equipped = profile?.equippedEffect ?? "none";
  const ratingForm = ratingStats(answerLog);
  const ratingByDifficulty = ratingPerDifficulty(answerLog);
  const baseProfile: Profile = profile ?? {
    name: "Bhai",
    klass: "",
    exam: "jee-main",
    attemptYear: "2027",
    level: "Just starting",
    petName: "Bhai",
    petColor: "lime",
  };

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mono-label text-lime">Credit Lab</p>
          <h1 className="display mt-2 text-4xl sm:text-5xl">Spend your grind.</h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-paper/50">
            Rating practice se earn hota hai. Credits se lab chalta hai. Dono alag hain, dono tere.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <span className="flex h-11 items-center gap-2 rounded-full border border-lime/30 bg-lime/10 px-4 text-sm font-semibold text-lime">
            <Gem className="h-4 w-4" /> {formatNumber(coins)} credits
          </span>
          <span className="flex h-11 items-center gap-2 rounded-full border border-lime/25 bg-ink-2 px-4 text-sm font-medium text-lime">
            <Gauge className="h-4 w-4" /> {formatNumber(rating)} rating
          </span>
          <span className="flex h-11 items-center gap-2 rounded-full border border-line bg-ink-2 px-4 text-sm font-medium text-paper/60">
            <Zap className="h-4 w-4 text-lime" /> {formatNumber(xp)} XP
          </span>
        </div>
      </div>

      <section className="ink-card relative overflow-hidden p-5 sm:p-6">
        <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-lime/10 blur-3xl" />
        <div className="relative flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-lime/10 text-lime">
              <Gauge className="h-5 w-5" />
            </span>
            <div>
              <p className="mono-label text-paper/35">Rating engine</p>
              <p className="display mt-1 text-3xl text-lime">{formatNumber(rating)}</p>
              <p className="mt-1 max-w-xl text-[11px] leading-relaxed text-paper/45">
                Difficulty, accuracy, pace, streak aur comeback se rating banta hai. Kisi se compare nahi hota.
              </p>
            </div>
          </div>
          <span className="rounded-full border border-lime/30 bg-lime/10 px-3 py-1 text-[10px] font-semibold text-lime">
            {ratingForm.form} · +{ratingForm.earned} this week
          </span>
        </div>
        <div className="relative mt-4 grid gap-2 sm:grid-cols-3">
          {(["easy", "medium", "hard"] as const).map((difficulty) => (
            <div key={difficulty} className="rounded-2xl border border-line bg-ink px-4 py-3">
              <p className="mono-label text-paper/30">{difficulty}</p>
              <p className="mt-1 text-lg font-semibold">+{ratingByDifficulty[difficulty].earned}</p>
              <p className="text-[10px] text-paper/30">{ratingByDifficulty[difficulty].count} attempts</p>
            </div>
          ))}
        </div>
      </section>

      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { icon: Zap, label: "Answers", detail: "5 credits per correct answer", href: "/app/practice" },
          { icon: Timer, label: "Focus", detail: "1 credit per 5 focused minutes", href: "/app/focus" },
          { icon: Trophy, label: "Mocks", detail: "Up to 25 credits per mock", href: "/app/test/mock" },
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
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold">Function lab</h2>
            <p className="mt-1 text-xs text-paper/40">Har unlock kisi real flow ko badalta hai. Pure decoration alag niche hai.</p>
          </div>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {upgradeCatalog.map((upgrade) => {
            const isOwned = effectsOwned.has(upgrade.id);
            return (
              <article
                key={upgrade.id}
                className={cn(
                  "relative overflow-hidden rounded-[1.5rem] border bg-ink-2/60 p-5 transition",
                  isOwned ? "border-lime/50" : "border-line hover:border-paper/25",
                )}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="mono-label text-paper/35">{upgrade.eyebrow}</p>
                    <p className="mt-1 text-lg font-semibold">{upgrade.label}</p>
                    <p className="mt-1 text-xs leading-relaxed text-paper/45">{upgrade.detail}</p>
                  </div>
                  <span
                    className={cn(
                      "shrink-0 rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider",
                      isOwned ? "border-lime/30 bg-lime/10 text-lime" : "border-line text-paper/45",
                    )}
                  >
                    {isOwned ? "Owned" : `${upgrade.price} credits`}
                  </span>
                </div>

                <div className="mt-4">
                  <UpgradePreview id={upgrade.id} />
                </div>

                {isOwned ? (
                  <div className="mt-4 space-y-3">
                    {upgrade.id === "spotlight" ? (
                      <div className="rounded-2xl border border-line bg-ink p-3">
                        <p className="mono-label text-paper/35">
                          {spotlightCharges} charge{spotlightCharges === 1 ? "" : "s"}
                          {spotlight ? ` · ${spotlight.topic}` : ""}
                        </p>
                        <div className="mt-2 flex gap-2">
                          <input
                            value={spotlightTopic}
                            onChange={(event) => setSpotlightTopic(event.target.value.slice(0, 40))}
                            placeholder="Thermodynamics"
                            aria-label="Spotlight topic"
                            className="h-10 min-w-0 flex-1 rounded-xl border border-line bg-ink-2 px-3 text-xs text-paper outline-none transition focus:border-lime"
                          />
                          <Button onClick={handleSpotlight} size="sm" disabled={spotlightCharges < 1 || !spotlightTopic.trim()}>
                            Set
                          </Button>
                        </div>
                      </div>
                    ) : null}

                    {upgrade.id === "focus-aura" ? (
                      <div className="grid grid-cols-4 gap-2">
                        {focusAuras.map((aura) => (
                          <button
                            key={aura.id}
                            type="button"
                            disabled={aura.id !== "ink" && !isOwned}
                            onClick={() => handleAura(aura.id)}
                            aria-pressed={focusAura === aura.id}
                            className={cn(
                              "rounded-xl border px-2 py-2 text-[10px] transition",
                              focusAura === aura.id ? "border-lime bg-lime text-ink font-semibold" : "border-line text-paper/50",
                            )}
                          >
                            {aura.label}
                          </button>
                        ))}
                      </div>
                    ) : null}

                    {upgrade.id === "coach-cards" ? (
                      <ButtonLink href="/app/doubt" size="sm" variant="outline" className="w-full">
                        Open Coach Cards <ArrowRight className="h-3.5 w-3.5" />
                      </ButtonLink>
                    ) : null}

                    {upgrade.id === "rewind" ? (
                      <div className="rounded-2xl border border-line bg-ink p-3">
                        <p className="mono-label text-paper/35">{rewindTokens} rematch token{rewindTokens === 1 ? "" : "s"} ready</p>
                        <ButtonLink href="/app/boss" size="sm" variant="outline" className="mt-2 w-full">
                          Enter Boss Arena <ArrowRight className="h-3.5 w-3.5" />
                        </ButtonLink>
                      </div>
                    ) : null}

                    {upgrade.id === "nameplate" ? (
                      <div className="flex gap-2">
                        <input
                          value={deskTitle}
                          onChange={(event) => setDeskTitleInput(event.target.value.slice(0, 24))}
                          placeholder="Night Shift Topper"
                          aria-label="Desk title"
                          className="h-10 min-w-0 flex-1 rounded-xl border border-line bg-ink px-3 text-xs text-paper outline-none transition focus:border-lime"
                        />
                        <Button onClick={handleDeskTitle} size="sm">
                          Forge
                        </Button>
                      </div>
                    ) : null}

                    {upgrade.id === "pet-comet" ? (
                      <Button onClick={handleComet} size="sm" variant="outline" className="w-full">
                        Equip comet trail <ArrowRight className="h-3.5 w-3.5" />
                      </Button>
                    ) : null}
                  </div>
                ) : (
                  <Button
                    onClick={() => handleBuyUpgrade(upgrade.id)}
                    size="sm"
                    className="mt-4 w-full"
                    disabled={coins < upgrade.price}
                  >
                    {coins < upgrade.price ? <Lock className="h-3.5 w-3.5" /> : <Gem className="h-3.5 w-3.5" />}
                    {coins < upgrade.price ? "Need credits" : "Unlock upgrade"}
                  </Button>
                )}

                {notice?.id === upgrade.id ? (
                  <p role="status" className={cn("mt-3 text-center text-[11px]", notice.ok ? "text-lime" : "text-tangerine")}>
                    {notice.text}
                  </p>
                ) : null}
              </article>
            );
          })}
        </div>
      </section>

      <section>
        <div className="flex items-end justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold">Profile effects</h2>
            <p className="mt-1 text-xs text-paper/40">Pure flex. Zero power, full personality.</p>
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
            const key = `effect-${effect.id}`;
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
                      onClick={() => handleEquipEffect(effect.id)}
                      variant={isEquipped ? "outline" : "primary"}
                      size="sm"
                      className="flex-1"
                      disabled={isEquipped}
                    >
                      {isEquipped ? (
                        <>
                          <Check className="h-3.5 w-3.5" /> Equipped
                        </>
                      ) : (
                        "Equip"
                      )}
                    </Button>
                  ) : (
                    <Button
                      onClick={() => handleBuyEffect(effect.id)}
                      size="sm"
                      className="flex-1"
                      disabled={coins < effect.price}
                    >
                      {coins < effect.price ? <Lock className="h-3.5 w-3.5" /> : <Gem className="h-3.5 w-3.5" />}
                      {coins < effect.price ? "Need credits" : "Unlock"}
                    </Button>
                  )}
                </div>
                {notice?.id === key ? (
                  <p role="status" className={cn("mt-3 text-center text-[11px]", notice.ok ? "text-lime" : "text-tangerine")}>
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
            <Target className="h-5 w-5" />
          </span>
          <div>
            <p className="text-sm font-semibold">Rating farm mat karo.</p>
            <p className="mt-0.5 text-xs text-paper/40">Slow, clean attempts beat speed runs. The math rewards both.</p>
          </div>
        </div>
        <ButtonLink href="/app/analytics" variant="outline" size="sm">
          See rating breakdown <ArrowRight className="h-3.5 w-3.5" />
        </ButtonLink>
      </section>
    </div>
  );
}
