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
  themeFor,
  totalFocusMinutes,
  type ProfileStatsInput,
} from "@/lib/profile-data";
import { ratingStats } from "@/lib/rating";
import { levelFromXp, levelLabel, levelProgress } from "@/lib/level";
import { useStore } from "@/lib/store";
import type { Profile, ProfileEffect, ProfileTheme } from "@/lib/types";
import { useMounted } from "@/lib/use-mounted";
import { cn, formatNumber } from "@/lib/utils";

const statusPresets = ["Grinding 📚", "Chai break ☕", "Exam mode 😤", "Just vibes ✨"];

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
  const theme = themeFor(banner);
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

      <section className={cn("overflow-hidden rounded-[1.75rem] border border-line bg-gradient-to-br", theme.banner)}>
        <div className="h-24 sm:h-32" />
        <div className="relative -mt-14 px-5 pb-6 sm:-mt-16 sm:px-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex items-end gap-4">
              <ProfileAvatar profile={previewProfile} size={88} showStatus className="pb-pop" />
              <div className="pb-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="display text-3xl sm:text-4xl">{name.trim() || "Bhai"}</h2>
                  <span className={cn("rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider", theme.chip)}>
                    {levelLabel(xp)}
                  </span>
                </div>
                <p className="mt-1 text-xs text-paper/45">
                  @{name.trim().toLowerCase().replace(/[^a-z0-9]+/g, "") || "bhai"} ·{" "}
                  {profile?.exam?.replace(/-/g, " ").toUpperCase() ?? "EXAM"} ·{" "}
                  {profile?.attemptYear ?? "2027"}
                </p>
                <div className="mt-2 max-w-xs">
                  <div className="flex items-center justify-between text-[10px] text-paper/35">
                    <span>{level.minXp} XP</span>
                    <span>{level.nextXp !== null ? `${level.nextXp} XP` : "Max"}</span>
                  </div>
                  <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-ink/60">
                    <div className={cn("h-full rounded-full", theme.dot)} style={{ width: `${levelPct}%` }} />
                  </div>
                </div>
                <p className="mt-2 text-sm text-paper/70">{status.trim() || "Status set nahi kiya abhi tak."}</p>
              </div>
            </div>
            <div className="flex gap-2">
              <span className="rounded-full border border-lime/30 bg-lime/10 px-3 py-1.5 text-xs font-semibold text-lime">
                {earnedBadges}/{badges.length} badges
              </span>
              <span className="rounded-full border border-line bg-ink/70 px-3 py-1.5 text-xs text-paper/60">
                {effect.emoji} {effect.label}
              </span>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-7">
            {[
              { icon: Gauge, label: "Rating", value: formatNumber(rating) },
              { icon: Zap, label: "XP", value: formatNumber(xp) },
              { icon: Gem, label: "Credits", value: formatNumber(coins) },
              { icon: Flame, label: "Streak", value: `${streak}d` },
              { icon: Timer, label: "Focus", value: formatFocus(focusMinutes) },
              { icon: Trophy, label: "Answered", value: formatNumber(answered) },
              { icon: BadgeCheck, label: "Accuracy", value: answered ? `${Math.round((correct / answered) * 100)}%` : "0%" },
            ].map((stat) => (
              <div key={stat.label} className="rounded-2xl border border-line bg-ink/70 p-3 backdrop-blur-sm">
                <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-paper/40">
                  <stat.icon className="h-3 w-3 text-lime" /> {stat.label}
                </div>
                <p className="mt-1 font-mono text-lg font-semibold text-paper">{stat.value}</p>
              </div>
            ))}
          </div>

          <p className="mt-3 text-[11px] text-paper/35">
            Rating = difficulty + accuracy + pace + comeback. Last 7 days: +{form.earned} · {form.form}
            {form.avgSeconds ? ` · ${form.avgSeconds}s average` : ""}
          </p>

          {profile?.aspirations ? (
            <p className="mt-5 rounded-2xl border border-line bg-ink/60 p-4 text-sm italic leading-relaxed text-paper/65">
              “{profile.aspirations}”
            </p>
          ) : null}
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
        <section className="rounded-[1.5rem] border border-line bg-ink-2/60 p-5 sm:p-6">
          <div className="flex items-center gap-2">
            <Palette className="h-4 w-4 text-lime" />
            <h3 className="text-lg font-semibold">Make it yours</h3>
          </div>

          <div className="mt-5 grid gap-4">
            <label className="block">
              <span className="text-xs font-medium uppercase tracking-wider text-paper/40">Display name</span>
              <input
                value={name}
                onChange={(event) => setName(event.target.value)}
                maxLength={32}
                className="mt-1 w-full rounded-xl border border-line bg-ink px-3 py-2.5 text-sm text-paper outline-none transition placeholder:text-paper/25 focus:border-lime/60 focus:ring-2 focus:ring-lime/15"
                placeholder="Apna naam"
              />
            </label>

            <label className="block">
              <span className="text-xs font-medium uppercase tracking-wider text-paper/40">Custom status</span>
              <input
                value={status}
                onChange={(event) => setStatus(event.target.value)}
                maxLength={60}
                className="mt-1 w-full rounded-xl border border-line bg-ink px-3 py-2.5 text-sm text-paper outline-none transition placeholder:text-paper/25 focus:border-lime/60 focus:ring-2 focus:ring-lime/15"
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
                      ? "border-lime bg-lime/10 text-lime"
                      : "border-line text-paper/50 hover:border-paper/40 hover:text-paper",
                  )}
                >
                  {preset}
                </button>
              ))}
            </div>

            <label className="block">
              <span className="text-xs font-medium uppercase tracking-wider text-paper/40">Aspirations</span>
              <textarea
                value={aspirations}
                onChange={(event) => setAspirations(event.target.value)}
                maxLength={240}
                rows={2}
                className="mt-1 w-full resize-none rounded-xl border border-line bg-ink px-3 py-2.5 text-sm text-paper outline-none transition placeholder:text-paper/25 focus:border-lime/60 focus:ring-2 focus:ring-lime/15"
                placeholder="Tiranga le ke aaunga."
              />
            </label>

            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium uppercase tracking-wider text-paper/40">Display picture</span>
                <label
                  htmlFor="avatar-upload"
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-[11px] text-paper/60 transition hover:border-lime hover:text-lime"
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
                        ? "border-lime bg-lime/10"
                        : "border-line bg-ink hover:border-paper/40",
                    )}
                  >
                    {preset.emoji}
                  </button>
                ))}
              </div>
              {avatar.startsWith("data:image/") ? (
                <p className="mt-2 text-[11px] text-paper/40">Custom photo selected. Save karoge to device pe reh jayegi.</p>
              ) : null}
            </div>

            <div>
              <span className="text-xs font-medium uppercase tracking-wider text-paper/40">Banner colour</span>
              <div className="mt-3 flex flex-wrap gap-2">
                {profileThemeList.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setBanner(item.id)}
                    aria-pressed={banner === item.id}
                    className={cn(
                      "h-10 w-16 rounded-xl border bg-gradient-to-br transition hover:-translate-y-0.5",
                      item.banner,
                      banner === item.id ? "border-paper" : "border-line",
                    )}
                    aria-label={item.label}
                  >
                    {banner === item.id ? <Check className="mx-auto h-4 w-4 text-paper" /> : null}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium uppercase tracking-wider text-paper/40">Profile effect</span>
                <Link href="/app/shop" className="text-[11px] font-semibold text-lime hover:underline">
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
                        "flex items-center gap-3 rounded-xl border p-3 transition",
                        selected ? "border-lime bg-lime/5" : "border-line bg-ink",
                      )}
                    >
                      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-ink-2 text-lg">
                        {item.emoji}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-semibold text-paper">{item.label}</p>
                        <p className="truncate text-[10px] text-paper/40">{item.detail}</p>
                      </div>
                      {unlocked ? (
                        <button
                          type="button"
                          onClick={() => setEquippedEffect(item.id)}
                          className={cn(
                            "rounded-full px-2.5 py-1 text-[10px] font-semibold transition",
                            selected ? "bg-lime text-ink" : "border border-line text-paper/50 hover:border-lime hover:text-lime",
                          )}
                        >
                          {selected ? "On" : "Use"}
                        </button>
                      ) : (
                        <ButtonLink href="/app/shop" variant="outline" size="sm" className="h-7 px-2.5 text-[10px]">
                          {item.price} <Gem className="h-3 w-3 text-lime" />
                        </ButtonLink>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="flex h-11 items-center justify-center gap-2 rounded-full border border-line bg-ink px-4 text-xs text-paper/45">
              {saved ? <Check className="h-4 w-4 text-lime" /> : <Sparkles className="h-4 w-4 text-lime" />}
              {saved ? "Saved automatically" : "Changes save as you type"}
            </div>
          </div>
        </section>

        <div className="space-y-6">
          <section className="rounded-[1.5rem] border border-line bg-ink-2/60 p-5 sm:p-6">
            <div className="flex items-center gap-2">
              <Trophy className="h-4 w-4 text-lime" />
              <h3 className="text-lg font-semibold">Badges</h3>
              <span className="ml-auto text-[11px] text-paper/40">{earnedBadges} unlocked</span>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
              {badges.map((badge) => (
                <div
                  key={badge.id}
                  title={badge.detail}
                  className={cn(
                    "rounded-2xl border p-3 text-center transition",
                    badge.earned
                      ? "border-lime/30 bg-lime/5"
                      : "border-line bg-ink opacity-45",
                  )}
                >
                  <div className="text-2xl">{badge.earned ? badge.emoji : "🔒"}</div>
                  <p className="mt-1.5 text-[11px] font-semibold leading-tight text-paper/80">{badge.label}</p>
                  <p className="mt-1 text-[9px] leading-tight text-paper/40">{badge.detail}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-[1.5rem] border border-line bg-ink-2/60 p-5 sm:p-6">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-lime" />
              <h3 className="text-lg font-semibold">Recent activity</h3>
            </div>
            <div className="mt-4 space-y-2">
              {feed.length ? (
                feed.map((item) => (
                  <div key={item.id} className="flex items-center gap-3 rounded-xl border border-line bg-ink px-3 py-2.5">
                    <span className="text-lg">{item.emoji}</span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-medium text-paper/85">{item.title}</p>
                      <p className="truncate text-[10px] text-paper/40">{item.detail}</p>
                    </div>
                    <span className="shrink-0 text-[10px] text-paper/35">{item.at}</span>
                  </div>
                ))
              ) : (
                <div className="rounded-xl border border-dashed border-line px-4 py-8 text-center">
                  <p className="text-sm text-paper/50">Abhi kuch activity nahi.</p>
                  <p className="mt-1 text-xs text-paper/35">Pehla question solve kar, feed bhar jayega.</p>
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
