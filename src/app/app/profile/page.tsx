"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Camera,
  Check,
  Flame,
  Gauge,
  Gem,
  Palette,
  Sparkles,
  Timer,
  Trophy,
  Zap,
} from "lucide-react";
import { ProfileAvatar } from "@/components/profile/profile-avatar";
import { ButtonLink } from "@/components/ui/button";
import { PageLoader } from "@/components/ui/page-loader";
import {
  activityFeed,
  avatarPresets,
  deriveBadges,
  effectFor,
  formatFocus,
  profileEffects,
  profileThemeList,
  totalFocusMinutes,
  type ProfileStatsInput,
} from "@/lib/profile-data";
import { ratingStats } from "@/lib/rating";
import { levelFromXp, levelLabel, levelProgress } from "@/lib/level";
import { toneCycle, toneStyles, type Tone } from "@/lib/accents";
import { useStore } from "@/lib/store";
import type { Profile, ProfileEffect, ProfileTheme } from "@/lib/types";
import { useMounted } from "@/lib/use-mounted";
import { cn, formatNumber } from "@/lib/utils";

const statusPresets = ["Grinding 📚", "Chai break ☕", "Exam mode 😤", "Just vibes ✨"];

const bannerTone: Record<ProfileTheme, Tone> = {
  lime: "lime",
  tangerine: "tangerine",
  butter: "butter",
  ocean: "sky",
  violet: "berry",
};

function resizeAvatar(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("read-failed"));
    reader.onload = () => {
      const image = new window.Image();
      image.onerror = () => reject(new Error("decode-failed"));
      image.onload = () => {
        const canvas = document.createElement("canvas");
        const size = 256;
        canvas.width = size;
        canvas.height = size;
        const context = canvas.getContext("2d");
        if (!context) {
          reject(new Error("canvas-failed"));
          return;
        }
        const side = Math.min(image.width, image.height);
        const sx = (image.width - side) / 2;
        const sy = (image.height - side) / 2;
        context.drawImage(image, sx, sy, side, side, 0, 0, size, size);
        resolve(canvas.toDataURL("image/jpeg", 0.82));
      };
      image.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export default function ProfilePage() {
  const mounted = useMounted();
  const profile = useStore((state) => state.profile);
  const updateProfile = useStore((state) => state.updateProfile);
  const xp = useStore((state) => state.xp);
  const coins = useStore((state) => state.coins);
  const rating = useStore((state) => state.rating);
  const streak = useStore((state) => state.streak);
  const bestStreak = useStore((state) => state.bestStreak);
  const answered = useStore((state) => state.answered);
  const correct = useStore((state) => state.correct);
  const mistakesFixed = useStore((state) => state.mistakesFixed);
  const answerLog = useStore((state) => state.answerLog);
  const mockResults = useStore((state) => state.mockResults);
  const bossResults = useStore((state) => state.bossResults);
  const focusSessions = useStore((state) => state.focusSessions);
  const lectureFocusSessions = useStore((state) => state.lectureFocusSessions);
  const battles = useStore((state) => state.battles);
  const stickers = useStore((state) => state.stickers);
  const petMemories = useStore((state) => state.petMemories);

  const [name, setName] = useState("Bhai");
  const [status, setStatus] = useState("");
  const [aspirations, setAspirations] = useState("");
  const [avatar, setAvatar] = useState("🧑‍🎓");
  const [banner, setBanner] = useState<ProfileTheme>("lime");
  const [equippedEffect, setEquippedEffect] = useState<ProfileEffect>("none");
  const [saved, setSaved] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const prefilled = useRef(false);
  const autoSaveTimer = useRef<number | null>(null);
  const savedTimer = useRef<number | null>(null);

  useEffect(() => {
    if (!mounted || prefilled.current) return;
    prefilled.current = true;
    setName(profile?.name ?? "Bhai");
    setStatus(profile?.status ?? "");
    setAspirations(profile?.aspirations ?? "");
    setAvatar(profile?.avatar ?? "🧑‍🎓");
    setBanner(profile?.banner ?? "lime");
    setEquippedEffect(profile?.equippedEffect ?? "none");
  }, [mounted, profile]);

  useEffect(() => {
    if (!mounted || !prefilled.current) return;
    if (autoSaveTimer.current) window.clearTimeout(autoSaveTimer.current);
    autoSaveTimer.current = window.setTimeout(() => {
      updateProfile({
        name: name.trim() || "Bhai",
        avatar,
        banner,
        status: status.trim().slice(0, 60),
        aspirations: aspirations.trim().slice(0, 240),
        equippedEffect,
      });
      setSaved(true);
      if (savedTimer.current) window.clearTimeout(savedTimer.current);
      savedTimer.current = window.setTimeout(() => setSaved(false), 1600);
    }, 600);
    return () => {
      if (autoSaveTimer.current) window.clearTimeout(autoSaveTimer.current);
    };
  }, [mounted, name, avatar, banner, status, aspirations, equippedEffect, updateProfile]);

  const stats = useMemo<ProfileStatsInput>(
    () => ({
      xp,
      coins,
      streak,
      bestStreak,
      answered,
      correct,
      mistakesFixed,
      answerLog,
      mockResults,
      bossResults,
      focusSessions,
      lectureFocusSessions,
      battles,
      stickers,
      petMemories,
    }),
    [
      xp,
      coins,
      streak,
      bestStreak,
      answered,
      correct,
      mistakesFixed,
      answerLog,
      mockResults,
      bossResults,
      focusSessions,
      lectureFocusSessions,
      battles,
      stickers,
      petMemories,
    ],
  );

  const badges = useMemo(() => deriveBadges(stats), [stats]);
  const feed = useMemo(() => activityFeed(stats), [stats]);
  const focusMinutes = useMemo(() => totalFocusMinutes(stats), [stats]);
  const form = useMemo(
    () =>
      mounted
        ? ratingStats(answerLog)
        : { earned: 0, count: 0, accuracy: null, avgSeconds: null, form: "Building" as const },
    [answerLog, mounted],
  );
  const heroTone = bannerTone[banner] ?? "lime";
  const tone = toneStyles[heroTone];
  const effect = effectFor(equippedEffect);
  const level = levelFromXp(xp);
  const levelPct = Math.round(levelProgress(xp) * 100);
  const owned = useMemo(() => new Set<ProfileEffect>(profile?.ownedEffects ?? ["none"]), [profile?.ownedEffects]);
  const earnedBadges = badges.filter((badge) => badge.earned).length;
  const baseProfile: Profile = profile ?? {
    name: "Bhai",
    klass: "",
    exam: "jee-main",
    attemptYear: "2027",
    level: "Just starting",
    petName: "Bhai",
    petColor: "lime",
  };
  const previewProfile: Profile = {
    ...baseProfile,
    name: name.trim() || "Bhai",
    avatar,
    banner,
    equippedEffect,
  };

  if (!mounted) {
    return <PageLoader label="Profile load ho rahi hai" />;
  }

  async function handleAvatarFile(file?: File) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setUploadError("Image file chahiye, bro.");
      return;
    }
    if (file.size > 4_000_000) {
      setUploadError("4MB se chota photo daalo.");
      return;
    }
    try {
      const dataUrl = await resizeAvatar(file);
      setAvatar(dataUrl);
      setUploadError(null);
    } catch {
      setUploadError("Photo load nahi hua. Doosra try karo.");
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mono-label text-lime">Your corner</p>
          <h1 className="display mt-2 text-4xl sm:text-5xl">Profile, but make it yours.</h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-paper/50">
            DP, status, colours, badges, focus hours — sab yahin. Pet alag page pe hai, isliye topbar ab tumhe dikhta
            hai.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <ButtonLink href="/app/shop" variant="outline" size="sm">
            <Gem className="h-3.5 w-3.5 text-lime" /> Shop
          </ButtonLink>
          <ButtonLink href="/app/friends" variant="outline" size="sm">
            Friends <ArrowRight className="h-3.5 w-3.5" />
          </ButtonLink>
        </div>
      </div>

      <section className="overflow-hidden rounded-[1.75rem] border-2 border-ink bg-paper text-ink shadow-[7px_7px_0_0_#0B0B0C]">
        <div className={cn("h-24 border-b-2 border-ink sm:h-32", tone.bg)} />
        <div className="relative -mt-12 px-5 pb-6 sm:-mt-14 sm:px-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex items-end gap-4">
              <ProfileAvatar profile={previewProfile} size={88} showStatus className="pb-pop" />
              <div className="pb-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="display text-3xl text-ink sm:text-4xl">{name.trim() || "Bhai"}</h2>
                  <span className="rounded-full border-2 border-ink bg-ink px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-paper">
                    {levelLabel(xp)}
                  </span>
                </div>
                <p className="mt-1 text-xs text-ink/55">
                  @{name.trim().toLowerCase().replace(/[^a-z0-9]+/g, "") || "bhai"} ·{" "}
                  {profile?.exam?.replace(/-/g, " ").toUpperCase() ?? "EXAM"} ·{" "}
                  {profile?.attemptYear ?? "2027"}
                </p>
                <div className="mt-2 max-w-xs">
                  <div className="flex items-center justify-between text-[10px] text-ink/50">
                    <span>{level.minXp} XP</span>
                    <span>{level.nextXp !== null ? `${level.nextXp} XP` : "Max"}</span>
                  </div>
                  <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-ink/15">
                    <div className={cn("h-full rounded-full", tone.bg)} style={{ width: `${levelPct}%` }} />
                  </div>
                </div>
                <p className="mt-2 text-sm text-ink/70">{status.trim() || "Status set nahi kiya abhi tak."}</p>
              </div>
            </div>
            <div className="flex gap-2">
              <span className="rounded-full border-2 border-ink bg-lime px-3 py-1.5 text-xs font-semibold text-ink">
                {earnedBadges}/{badges.length} badges
              </span>
              <span className="rounded-full border-2 border-ink bg-paper px-3 py-1.5 text-xs text-ink/70">
                {effect.emoji} {effect.label}
              </span>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-4 xl:grid-cols-7">
            {[
              { icon: Gauge, label: "Rating", value: formatNumber(rating) },
              { icon: Zap, label: "XP", value: formatNumber(xp) },
              { icon: Gem, label: "Credits", value: formatNumber(coins) },
              { icon: Flame, label: "Streak", value: `${streak}d` },
              { icon: Timer, label: "Focus", value: formatFocus(focusMinutes) },
              { icon: Trophy, label: "Answered", value: formatNumber(answered) },
              { icon: BadgeCheck, label: "Accuracy", value: answered ? `${Math.round((correct / answered) * 100)}%` : "0%" },
            ].map((stat, index) => {
              const style = toneStyles[toneCycle[index % toneCycle.length]];
              return (
                <div
                  key={stat.label}
                  className={cn("rounded-2xl border-2 border-ink p-3 text-ink shadow-[3px_3px_0_0_#0B0B0C]", style.bg)}
                >
                  <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-ink/70">
                    <stat.icon className="h-3 w-3" /> {stat.label}
                  </div>
                  <p className="mt-1 font-mono text-lg font-bold text-ink">{stat.value}</p>
                </div>
              );
            })}
          </div>

          <p className="mt-3 text-[11px] text-ink/55">
            Rating = difficulty + accuracy + pace + comeback. Last 7 days: +{form.earned} · {form.form}
            {form.avgSeconds ? ` · ${form.avgSeconds}s average` : ""}
          </p>

          {profile?.aspirations ? (
            <p className="mt-5 rounded-2xl border-2 border-ink bg-butter px-4 py-3 text-sm font-medium italic leading-relaxed text-ink">
              “{profile.aspirations}”
            </p>
          ) : null}
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
        <section className="rounded-[1.5rem] border-2 border-ink bg-butter p-5 text-ink shadow-[6px_6px_0_0_#0B0B0C] sm:p-6">
          <div className="flex items-center gap-2">
            <Palette className="h-4 w-4 text-ink" />
            <h3 className="text-lg font-semibold">Make it yours</h3>
          </div>

          <div className="mt-5 grid gap-4">
            <label className="block">
              <span className="text-xs font-medium uppercase tracking-wider text-ink/60">Display name</span>
              <input
                value={name}
                onChange={(event) => setName(event.target.value)}
                maxLength={32}
                className="mt-1 w-full rounded-xl border-2 border-ink/25 bg-paper px-3 py-2.5 text-sm text-ink outline-none transition placeholder:text-ink/35 focus:border-ink focus:ring-2 focus:ring-ink/10"
                placeholder="Apna naam"
              />
            </label>

            <label className="block">
              <span className="text-xs font-medium uppercase tracking-wider text-ink/60">Custom status</span>
              <input
                value={status}
                onChange={(event) => setStatus(event.target.value)}
                maxLength={60}
                className="mt-1 w-full rounded-xl border-2 border-ink/25 bg-paper px-3 py-2.5 text-sm text-ink outline-none transition placeholder:text-ink/35 focus:border-ink focus:ring-2 focus:ring-ink/10"
                placeholder="Kya chal raha hai?"
              />
            </label>
            <div className="flex flex-wrap gap-2">
              {statusPresets.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setStatus(preset)}
                  className={cn(
                    "rounded-full border px-3 py-1.5 text-[11px] transition",
                    status === preset
                      ? "border-2 border-ink bg-ink text-paper"
                      : "border-2 border-ink/30 bg-paper/40 text-ink/70 hover:border-ink hover:text-ink",
                  )}
                >
                  {preset}
                </button>
              ))}
            </div>

            <label className="block">
              <span className="text-xs font-medium uppercase tracking-wider text-ink/60">Aspirations</span>
              <textarea
                value={aspirations}
                onChange={(event) => setAspirations(event.target.value)}
                maxLength={240}
                rows={2}
                className="mt-1 w-full resize-none rounded-xl border-2 border-ink/25 bg-paper px-3 py-2.5 text-sm text-ink outline-none transition placeholder:text-ink/35 focus:border-ink focus:ring-2 focus:ring-ink/10"
                placeholder="Tiranga le ke aaunga."
              />
            </label>

            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium uppercase tracking-wider text-ink/60">Display picture</span>
                <label
                  htmlFor="avatar-upload"
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border-2 border-ink bg-paper px-3 py-1.5 text-[11px] font-semibold text-ink transition hover:bg-ink hover:text-paper"
                >
                  <Camera className="h-3.5 w-3.5" /> Upload photo
                </label>
                <input
                  id="avatar-upload"
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(event) => void handleAvatarFile(event.target.files?.[0])}
                />
              </div>
              {uploadError ? <p className="mt-2 text-xs text-tangerine">{uploadError}</p> : null}
              <div className="mt-3 grid grid-cols-6 gap-2 sm:grid-cols-8">
                {avatarPresets.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => setAvatar(preset.emoji)}
                    aria-label={preset.label}
                    aria-pressed={avatar === preset.emoji}
                    className={cn(
                      "grid aspect-square place-items-center rounded-xl border text-xl transition hover:-translate-y-0.5",
                      avatar === preset.emoji
                        ? "border-2 border-ink bg-paper"
                        : "border-2 border-ink/25 bg-paper/40 hover:border-ink",
                    )}
                  >
                    {preset.emoji}
                  </button>
                ))}
              </div>
              {avatar.startsWith("data:image/") ? (
                <p className="mt-2 text-[11px] text-ink/55">Custom photo selected. Save karoge to device pe reh jayegi.</p>
              ) : null}
            </div>

            <div>
              <span className="text-xs font-medium uppercase tracking-wider text-ink/60">Banner colour</span>
              <div className="mt-3 flex flex-wrap gap-2">
                {profileThemeList.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setBanner(item.id)}
                    aria-pressed={banner === item.id}
                    className={cn(
                      "h-10 w-16 rounded-xl border-2 border-ink transition hover:-translate-y-0.5",
                      toneStyles[bannerTone[item.id]].bg,
                      banner === item.id && "ring-2 ring-ink ring-offset-2 ring-offset-butter",
                    )}
                    aria-label={item.label}
                  >
                    {banner === item.id ? <Check className="mx-auto h-4 w-4 text-ink" /> : null}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium uppercase tracking-wider text-ink/60">Profile effect</span>
                <Link href="/app/shop" className="text-[11px] font-semibold text-ink underline-offset-2 hover:underline">
                  Get more effects
                </Link>
              </div>
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                {profileEffects.map((item) => {
                  const unlocked = owned.has(item.id) || item.price === 0;
                  const selected = equippedEffect === item.id;
                  return (
                    <div
                      key={item.id}
                      className={cn(
                        "flex items-center gap-3 rounded-xl border-2 p-3 text-ink transition",
                        selected ? "border-ink bg-paper shadow-[3px_3px_0_0_#0B0B0C]" : "border-ink/25 bg-paper/40",
                      )}
                    >
                      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border-2 border-ink bg-butter text-lg">
                        {item.emoji}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-semibold text-ink">{item.label}</p>
                        <p className="truncate text-[10px] text-ink/55">{item.detail}</p>
                      </div>
                      {unlocked ? (
                        <button
                          type="button"
                          onClick={() => setEquippedEffect(item.id)}
                          className={cn(
                            "rounded-full px-2.5 py-1 text-[10px] font-semibold transition",
                            selected ? "bg-ink text-paper" : "border-2 border-ink bg-paper text-ink hover:bg-ink hover:text-paper",
                          )}
                        >
                          {selected ? "On" : "Use"}
                        </button>
                      ) : (
                        <Link
                          href="/app/shop"
                          className="inline-flex h-7 items-center gap-1 rounded-full border-2 border-ink bg-paper px-2.5 text-[10px] font-semibold text-ink transition hover:bg-ink hover:text-paper"
                        >
                          {item.price} <Gem className="h-3 w-3" />
                        </Link>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="flex h-11 items-center justify-center gap-2 rounded-full border-2 border-ink bg-paper px-4 text-xs font-semibold text-ink">
              {saved ? <Check className="h-4 w-4" /> : <Sparkles className="h-4 w-4" />}
              {saved ? "Saved automatically" : "Changes save as you type"}
            </div>
          </div>
        </section>

        <div className="space-y-6">
          <section className="rounded-[1.5rem] border-2 border-ink bg-mint p-5 text-ink shadow-[6px_6px_0_0_#0B0B0C] sm:p-6">
            <div className="flex items-center gap-2">
              <Trophy className="h-4 w-4 text-ink" />
              <h3 className="text-lg font-semibold">Badges</h3>
              <span className="ml-auto text-[11px] text-ink/60">{earnedBadges} unlocked</span>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
              {badges.map((badge) => (
                <div
                  key={badge.id}
                  title={badge.detail}
                  className={cn(
                    "rounded-2xl border-2 p-3 text-center transition",
                    badge.earned
                      ? "border-ink bg-paper"
                      : "border-ink/20 bg-paper/40 opacity-60",
                  )}
                >
                  <div className="text-2xl">{badge.earned ? badge.emoji : "🔒"}</div>
                  <p className="mt-1.5 text-[11px] font-semibold leading-tight text-ink/85">{badge.label}</p>
                  <p className="mt-1 text-[9px] leading-tight text-ink/55">{badge.detail}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-[1.5rem] border-2 border-ink bg-sky p-5 text-ink shadow-[6px_6px_0_0_#0B0B0C] sm:p-6">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-ink" />
              <h3 className="text-lg font-semibold">Recent activity</h3>
            </div>
            <div className="mt-4 space-y-2">
              {feed.length ? (
                feed.map((item) => (
                  <div key={item.id} className="flex items-center gap-3 rounded-xl border-2 border-ink/20 bg-paper/60 px-3 py-2.5">
                    <span className="text-lg">{item.emoji}</span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-medium text-ink/85">{item.title}</p>
                      <p className="truncate text-[10px] text-ink/60">{item.detail}</p>
                    </div>
                    <span className="shrink-0 text-[10px] text-ink/50">{item.at}</span>
                  </div>
                ))
              ) : (
                <div className="rounded-xl border-2 border-dashed border-ink/40 px-4 py-8 text-center">
                  <p className="text-sm font-medium text-ink/70">Abhi kuch activity nahi.</p>
                  <p className="mt-1 text-xs text-ink/55">Pehla question solve kar, feed bhar jayega.</p>
                  <ButtonLink href="/app/practice" size="sm" className="mt-4">
                    Practice karo <ArrowRight className="h-3.5 w-3.5" />
                  </ButtonLink>
                </div>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
