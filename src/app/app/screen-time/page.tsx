"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { RefreshCw, Send, ShieldCheck, Smartphone } from "lucide-react";
import { PermissionDialog } from "@/components/mobile/permission-dialog";
import { Pet } from "@/components/pet/pet";
import { petScreenTimeVerdict } from "@/lib/pet-mood";
import { sendScreenTimeNag } from "@/lib/native/notifications";
import { isNativeApp } from "@/lib/native/platform";
import { useMounted } from "@/lib/use-mounted";
import { getScreenTime, hasUsageAccess, openUsageAccessSettings, type ScreenTimeResult } from "@/lib/native/screen-time";
import { cn } from "@/lib/utils";

const distractingPackages = [
  "com.instagram.android",
  "com.facebook.katana",
  "com.facebook.orca",
  "com.google.android.youtube",
  "com.zhiliaoapp.musically",
  "com.snapchat.android",
  "com.twitter.android",
  "com.x.android",
  "com.whatsapp",
];

function minutesLabel(minutes: number) {
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest ? `${hours}h ${rest}m` : `${hours}h`;
}

export default function ScreenTimePage() {
  const mounted = useMounted();
  const native = mounted && isNativeApp();
  const [allowed, setAllowed] = useState(false);
  const [loading, setLoading] = useState(true);
  const [result, setResult] = useState<ScreenTimeResult | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [message, setMessage] = useState("");

  const refresh = useCallback(async () => {
    const enabled = await hasUsageAccess();
    setAllowed(enabled);
    if (!enabled) {
      setResult(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      setResult(await getScreenTime(1));
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Screen time data nahi mila.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void Promise.resolve().then(refresh);
  }, [refresh]);

  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState === "visible") void refresh();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [refresh]);

  async function openSettings() {
    setDialogOpen(false);
    setMessage("Usage access settings khol rahe hain. Wapas aate hi data refresh ho jayega.");
    await openUsageAccessSettings();
  }

  async function nag() {
    const top = result?.apps.find((app) => distractingPackages.includes(app.packageName));
    if (!top) {
      setMessage("Koi distracting app nahi mila. Pet chup hai, aur ye bhi ek achievement hai.");
      return;
    }
    const sent = await sendScreenTimeNag(top.label, top.minutes);
    setMessage(sent ? `${top.label} ke liye pet warning bhej diya.` : "Pehle notification permission allow karo.");
  }

  const distractingMinutes =
    result?.apps
      .filter((app) => distractingPackages.includes(app.packageName))
      .reduce((sum, app) => sum + app.minutes, 0) ?? 0;
  const verdict = petScreenTimeVerdict(result?.totalMinutes ?? 0, distractingMinutes);
  const maxMinutes = result?.apps[0]?.minutes ?? 1;

  return (
    <div className="mx-auto max-w-4xl">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mono-label text-lime">Phone desk</p>
          <h1 className="display mt-2 text-4xl sm:text-5xl">Screen time, with a judge.</h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-paper/50">
            Android usage data se dekhte hain ki din kahan gaya. Pet praise karega ya proper slam — depend on numbers.
          </p>
        </div>
        <ShieldCheck className="h-10 w-10 text-lime/70" />
      </div>

      <section className="ink-card mt-6 p-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-semibold">Usage access</p>
            <p className="mt-1 text-xs leading-relaxed text-paper/45">
              {native
                ? "Screen time data direct Android se aata hai. Koi server upload nahi."
                : "Ye feature Android APK me kaam karta hai. Web version me fake data nahi dikhte."}
            </p>
          </div>
          <span
            className={cn(
              "rounded-full border px-3 py-1 text-[10px] font-semibold uppercase tracking-wider",
              allowed ? "border-lime/40 bg-lime/10 text-lime" : "border-line text-paper/40",
            )}
          >
            {allowed ? "allowed" : "not allowed"}
          </span>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {allowed ? (
            <button
              type="button"
              onClick={() => void refresh()}
              className="inline-flex h-10 items-center gap-2 rounded-full bg-lime px-5 text-sm font-semibold text-ink transition hover:bg-lime/90"
            >
              <RefreshCw className={cn("h-4 w-4", loading && "animate-spin")} /> Refresh
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setDialogOpen(true)}
              className="inline-flex h-10 items-center gap-2 rounded-full bg-lime px-5 text-sm font-semibold text-ink transition hover:bg-lime/90"
            >
              <Smartphone className="h-4 w-4" /> Enable usage access
            </button>
          )}
          <Link
            href="/app/notifications"
            className="inline-flex h-10 items-center rounded-full border border-line px-5 text-sm text-paper/60 transition hover:border-paper/40 hover:text-paper"
          >
            Notifications
          </Link>
        </div>
        {message ? <p className="mt-3 text-xs text-paper/55">{message}</p> : null}
      </section>

      {allowed && result ? (
        <>
          <section className="mt-6 grid gap-3 sm:grid-cols-3">
            <div className="ink-card p-4">
              <p className="mono-label text-paper/35">Total today</p>
              <p className="display mt-2 text-3xl">{minutesLabel(result.totalMinutes)}</p>
            </div>
            <div className="ink-card p-4">
              <p className="mono-label text-paper/35">Other apps</p>
              <p className="display mt-2 text-3xl">{minutesLabel(distractingMinutes)}</p>
            </div>
            <div className="ink-card p-4">
              <p className="mono-label text-paper/35">Apps tracked</p>
              <p className="display mt-2 text-3xl">{result.apps.length}</p>
            </div>
          </section>

          <section className="paper-card mt-6 flex flex-col gap-5 p-5 sm:flex-row sm:items-center">
            <Pet mood={verdict.mood} color={undefined} size={108} float={false} name="Pet" />
            <div>
              <p
                className={cn(
                  "mono-label",
                  verdict.tone === "good" ? "text-ink/50" : "text-red-600",
                )}
              >
                Pet verdict · {verdict.tone}
              </p>
              <h2 className="display mt-1 text-2xl text-ink sm:text-3xl">{verdict.headline}</h2>
              <p className="mt-2 text-sm leading-relaxed text-ink/65">{verdict.line}</p>
              <button
                type="button"
                onClick={() => void nag()}
                className="mt-4 inline-flex h-10 items-center gap-2 rounded-full bg-ink px-5 text-sm font-semibold text-paper transition hover:bg-ink-3"
              >
                <Send className="h-4 w-4" /> Send pet warning
              </button>
            </div>
          </section>

          <section className="mt-8">
            <h2 className="display text-2xl">Top apps</h2>
            <div className="mt-4 space-y-2">
              {result.apps.slice(0, 10).map((app) => {
                const distracting = distractingPackages.includes(app.packageName);
                return (
                  <div key={app.packageName} className="ink-card p-4">
                    <div className="flex items-center justify-between gap-3">
                      <p className="truncate text-sm font-medium">{app.label}</p>
                      <p className="mono-label shrink-0 text-paper/45">{minutesLabel(app.minutes)}</p>
                    </div>
                    <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-paper/5">
                      <div
                        className={cn("h-full rounded-full", distracting ? "bg-red-400" : "bg-lime")}
                        style={{ width: `${Math.max(4, Math.round((app.minutes / maxMinutes) * 100))}%` }}
                      />
                    </div>
                    <p className="mt-2 text-[10px] uppercase tracking-wider text-paper/25">
                      {distracting ? "pet is watching" : "tracked"}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>
        </>
      ) : (
        <section className="ink-card mt-6 p-10 text-center">
          <p className="display text-2xl">Waiting for Android data.</p>
          <p className="mt-2 text-xs text-paper/45">
            Usage access allow karo. Tab pet actual numbers ke saath award ya roast karega.
          </p>
        </section>
      )}

      <PermissionDialog
        open={dialogOpen}
        title="Allow usage access?"
        body="Screen time feature ko Android Usage Stats chahiye. Data isi phone par rehta hai."
        bullets={[
          "Sirf app-wise time dekhenge, koi screen capture nahi.",
          "Pet sirf local numbers par reaction dega.",
          "Koi data server par upload nahi hota.",
        ]}
        confirmLabel="Open Android settings"
        onConfirm={() => void openSettings()}
        onClose={() => setDialogOpen(false)}
      />
    </div>
  );
}
