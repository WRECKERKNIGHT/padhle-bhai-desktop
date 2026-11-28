"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, ArrowRight, Cloud, Download, LogOut, Mail, RefreshCw, RotateCcw, ShieldCheck, Upload } from "lucide-react";
import { GoogleAuthButton } from "@/components/auth/google-button";
import { useCloudSync } from "@/components/auth/cloud-sync-provider";
import { Button, ButtonLink } from "@/components/ui/button";
import { exportProgressBackup, importProgressBackup } from "@/lib/backup";
import { useStore } from "@/lib/store";
import { cloudConfigured, getSupabase } from "@/lib/supabase";
import { formatNumber } from "@/lib/utils";

type Busy = "idle" | "sending" | "verifying" | "restoring" | "signing-out";

export default function AccountPage() {
  const router = useRouter();
  const profile = useStore((state) => state.profile);
  const xp = useStore((state) => state.xp);
  const streak = useStore((state) => state.streak);
  const answered = useStore((state) => state.answered);
  const endGuest = useStore((state) => state.endGuest);

  const [email, setEmail] = useState("");
  const [token, setToken] = useState("");
  const [sent, setSent] = useState(false);
  const [sessionEmail, setSessionEmail] = useState<string | null>(null);
  const [busy, setBusy] = useState<Busy>("idle");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const supabase = getSupabase();
  const { status: syncStatus, message: syncMessage, syncNow } = useCloudSync();

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => {
      setSessionEmail(data.session?.user.email ?? null);
    });
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setSessionEmail(session?.user.email ?? null);
    });
    return () => data.subscription.unsubscribe();
  }, [supabase]);

  async function sendCode() {
    if (!supabase || !email.trim()) return;
    setBusy("sending");
    setError(null);
    setMessage(null);
    try {
      const { error: sendError } = await supabase.auth.signInWithOtp({
        email: email.trim(),
        options: {
          shouldCreateUser: true,
          emailRedirectTo:
            typeof window === "undefined" ? undefined : `${window.location.origin}/app/account`,
        },
      });
      if (sendError) {
        setError(sendError.message);
        return;
      }
      setSent(true);
      setMessage("Check your inbox. Open the link on this device, or paste the 6-digit code below.");
    } catch (sendFailure) {
      setError(sendFailure instanceof Error ? sendFailure.message : "Could not send the email.");
    } finally {
      setBusy("idle");
    }
  }

  async function verifyCode() {
    if (!supabase || !email.trim() || !token.trim()) return;
    setBusy("verifying");
    setError(null);
    try {
      const { error: verifyError } = await supabase.auth.verifyOtp({
        email: email.trim(),
        token: token.trim(),
        type: "email",
      });
      if (verifyError) {
        setError(verifyError.message);
        return;
      }
      setMessage("Signed in. Your save will restore or upload automatically.");
      setToken("");
    } catch (verifyFailure) {
      setError(verifyFailure instanceof Error ? verifyFailure.message : "Could not verify the code.");
    } finally {
      setBusy("idle");
    }
  }

  async function restore(file: File | undefined) {
    if (!file) return;
    if (!window.confirm("Replace this device's progress with this backup file?")) return;
    setBusy("restoring");
    setError(null);
    setMessage(null);
    try {
      await importProgressBackup(file);
      setMessage("Backup restored. This device now matches the file.");
    } catch (restoreError) {
      setError(restoreError instanceof Error ? restoreError.message : "Restore failed.");
    } finally {
      setBusy("idle");
    }
  }

  async function signOut() {
    if (!supabase) return;
    setBusy("signing-out");
    setError(null);
    try {
      const { error: signOutError } = await supabase.auth.signOut();
      if (signOutError) {
        setError(signOutError.message);
        return;
      }
      setSessionEmail(null);
      setSent(false);
      endGuest();
      router.push("/start");
    } catch (signOutFailure) {
      setError(signOutFailure instanceof Error ? signOutFailure.message : "Sign out failed.");
    } finally {
      setBusy("idle");
    }
  }

  const visibleError = error ?? (syncStatus === "error" ? syncMessage : null);
  const visibleMessage = syncStatus === "error" ? null : syncMessage ?? message;

  return (
    <div className="mx-auto max-w-3xl">
      <p className="mono-label text-lime">Account</p>
      <h1 className="display mt-2 text-4xl sm:text-5xl">
        Your progress. <span className="serif italic text-paper/50">Wherever you are.</span>
      </h1>
      <p className="mt-3 max-w-xl text-sm leading-relaxed text-paper/50">
        Local-first stays the default until you sign in. Google and email both work, and your save restores
        and updates automatically while signed in. No phone number, no ads, no public profile.
      </p>

      <div className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {[
          { label: "Name", value: profile?.name ?? "Bhai" },
          { label: "XP", value: formatNumber(xp) },
          { label: "Streak", value: `${streak}d` },
          { label: "Answered", value: formatNumber(answered) },
        ].map((item) => (
          <div key={item.label} className="rounded-2xl border border-line bg-ink-2 p-3.5">
            <p className="mono-label text-paper/30">{item.label}</p>
            <p className="mt-1.5 truncate text-sm font-semibold text-paper/80">{item.value}</p>
          </div>
        ))}
      </div>

      {!cloudConfigured ? (
        <section className="mt-6 ink-card p-5 sm:p-6">
          <div className="flex items-start gap-3">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-lime/10 text-lime">
              <Cloud className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-sm font-semibold">Cloud sync is not configured</h2>
              <p className="mt-1 text-xs leading-relaxed text-paper/45">
                The app is running in local-only mode. Everything works; the save lives in this browser.
              </p>
            </div>
          </div>

          <div className="mt-5 rounded-2xl border border-line bg-ink p-4">
            <p className="mono-label text-paper/30">To turn it on</p>
            <ol className="mt-3 space-y-2 text-xs leading-relaxed text-paper/50">
              <li>1. Create a Supabase project and run `supabase/schema.sql`.</li>
              <li>2. Copy `.env.example` to `.env.local` and fill the URL + anon key.</li>
              <li>3. Set `NEXT_PUBLIC_ENABLE_CLOUD_SYNC=1` and restart the dev server.</li>
              <li>4. Enable email auth in Supabase Authentication → Providers.</li>
            </ol>
          </div>

          <div className="mt-4 flex items-start gap-2 rounded-2xl border border-line px-4 py-3 text-[11px] text-paper/35">
            <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-lime/70" />
            RLS is on: a user can only read and write their own row.
          </div>
        </section>
      ) : sessionEmail ? (
        <section className="mt-6 ink-card p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Cloud className="h-4 w-4 text-lime" />
              <p className="text-sm font-semibold">{sessionEmail}</p>
            </div>
            <span className="rounded-full border border-lime/30 bg-lime/10 px-3 py-1 text-[10px] font-semibold text-lime">
              connected
            </span>
          </div>

          <p className="mt-3 text-xs leading-relaxed text-paper/45">
            Signed in. The newer of this device's save and your account's save is chosen when you sign in.
            Every change after that saves automatically. Guest mode stays local.
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-2">
            <Button
              onClick={() => void syncNow()}
              disabled={busy !== "idle" || syncStatus === "saving"}
              variant="outline"
              size="sm"
            >
              <RefreshCw className={syncStatus === "saving" ? "h-4 w-4 animate-spin" : "h-4 w-4"} />
              {syncStatus === "saving" ? "Saving..." : "Sync now"}
            </Button>
            <span className="rounded-full border border-lime/30 bg-lime/10 px-3 py-1 text-[10px] font-semibold text-lime">
              {syncStatus === "error" ? "Retry" : syncStatus === "saving" ? "Saving" : "Auto-save on"}
            </span>
          </div>

          <button
            type="button"
            onClick={signOut}
            disabled={busy !== "idle"}
            className="mt-4 inline-flex items-center gap-1.5 text-xs text-paper/40 transition hover:text-paper"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign out
          </button>
        </section>
      ) : (
        <section className="mt-6 ink-card p-5 sm:p-6">
          <div className="flex items-center gap-2">
            <Cloud className="h-4 w-4 text-lime" />
            <h2 className="text-sm font-semibold">Sign in to sync</h2>
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-paper/45">
            Google or email. No phone number, no public profile, no ads.
          </p>
          <div className="mt-4">
            <GoogleAuthButton redirectPath="/app/account" onError={setError} />
          </div>
          <div className="my-4 flex items-center gap-3">
            <span className="h-px flex-1 bg-line" />
            <span className="text-[10px] uppercase tracking-widest text-paper/25">or email</span>
            <span className="h-px flex-1 bg-line" />
          </div>

          <div className="flex items-center gap-2">
            <Mail className="h-4 w-4 text-lime" />
            <h2 className="text-sm font-semibold">Email sign-in</h2>
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-paper/45">
            A magic link and a 6-digit code both work. No password to forget.
          </p>

          <label className="mt-4 block">
            <span className="text-xs text-paper/45">Email</span>
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              autoComplete="email"
              className="mt-1.5 h-11 w-full rounded-2xl border border-line bg-ink px-4 text-sm text-paper outline-none transition focus:border-lime"
            />
          </label>

          <Button onClick={sendCode} disabled={!email.trim() || busy !== "idle"} size="md" className="mt-3 w-full sm:w-auto">
            <Mail className="h-4 w-4" />
            {busy === "sending" ? "Sending..." : "Send magic link"}
          </Button>

          {sent ? (
            <div className="mt-5 border-t border-line pt-4">
              <label className="block">
                <span className="text-xs text-paper/45">6-digit code from the email</span>
                <input
                  value={token}
                  onChange={(event) => setToken(event.target.value.replace(/\D/g, "").slice(0, 6))}
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  placeholder="000000"
                  className="mt-1.5 h-11 w-full rounded-2xl border border-line bg-ink px-4 font-mono text-sm tracking-[0.3em] text-paper outline-none transition focus:border-lime"
                />
              </label>
              <Button
                onClick={verifyCode}
                disabled={token.length < 6 || busy !== "idle"}
                size="md"
                className="mt-3 w-full sm:w-auto"
              >
                Verify code <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          ) : null}
        </section>
      )}

      {visibleMessage ? (
        <p className="mt-4 rounded-2xl border border-lime/30 bg-lime/10 px-4 py-3 text-xs text-lime">{visibleMessage}</p>
      ) : null}
      {visibleError ? (
        <p className="mt-4 flex items-start gap-2 rounded-2xl border border-paper/20 bg-paper/5 px-4 py-3 text-xs text-paper/60">
          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          {visibleError}
        </p>
      ) : null}

      <div className="mt-6 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={exportProgressBackup}
          disabled={busy !== "idle"}
          className="inline-flex h-11 items-center gap-2 rounded-full px-5 text-sm font-semibold text-paper/70 transition hover:bg-paper/5 hover:text-paper disabled:opacity-50"
        >
          <Download className="h-4 w-4" />
          Download backup
        </button>
        <label className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-full px-5 text-sm font-semibold text-paper/70 transition hover:bg-paper/5 hover:text-paper">
          <Upload className="h-4 w-4" />
          {busy === "restoring" ? "Restoring..." : "Restore backup"}
          <input
            type="file"
            accept="application/json,.json"
            className="sr-only"
            disabled={busy !== "idle"}
            onChange={(event) => {
              void restore(event.target.files?.[0]);
              event.target.value = "";
            }}
          />
        </label>
        <ButtonLink href="/welcome" variant="ghost" size="md">
          <RotateCcw className="h-4 w-4" />
          Replay tour
        </ButtonLink>
        <ButtonLink href="/app/pet" variant="ghost" size="md">
          Pet & stickers
        </ButtonLink>
        <ButtonLink href="/privacy" variant="ghost" size="md">
          Privacy
        </ButtonLink>
      </div>
    </div>
  );
}
