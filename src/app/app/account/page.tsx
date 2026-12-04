"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, ArrowRight, Cloud, Download, LogOut, Mail, RotateCcw, Upload } from "lucide-react";
import { UpdateStatus } from "@/components/app/update-status";
import { GoogleAuthButton } from "@/components/auth/google-button";
import { Button, ButtonLink } from "@/components/ui/button";
import { exportProgressBackup, importProgressBackup } from "@/lib/backup";
import { exams } from "@/lib/content";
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
  const updateProfile = useStore((state) => state.updateProfile);

  const [name, setName] = useState(profile?.name ?? "");
  const [targetExam, setTargetExam] = useState(profile?.exam ?? "jee-main");
  const [attemptYear, setAttemptYear] = useState(profile?.attemptYear ?? "");
  const [profileSaved, setProfileSaved] = useState(false);
  const [email, setEmail] = useState("");
  const [token, setToken] = useState("");
  const [sent, setSent] = useState(false);
  const [sessionEmail, setSessionEmail] = useState<string | null>(null);
  const [busy, setBusy] = useState<Busy>("idle");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const supabase = getSupabase();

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

  function saveProfile() {
    const nextName = name.trim().slice(0, 40);
    if (!nextName) return;
    updateProfile({
      name: nextName,
      exam: targetExam,
      attemptYear: attemptYear.trim().slice(0, 4),
    });
    setName(nextName);
    setAttemptYear(attemptYear.trim().slice(0, 4));
    setProfileSaved(true);
    window.setTimeout(() => setProfileSaved(false), 1800);
  }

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
      setMessage("Signed in. Your progress will keep itself up to date.");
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

  return (
    <div className="mx-auto max-w-3xl">
      <p className="mono-label text-lime">Account</p>
      <h1 className="display mt-2 text-4xl sm:text-5xl">
        Your progress. <span className="serif italic text-paper/50">Wherever you are.</span>
      </h1>
      <p className="mt-3 max-w-xl text-sm leading-relaxed text-paper/50">
        Sign in once and your progress keeps itself up to date everywhere. Google and email both work. No
        sync buttons, no phone number, no ads, no public profile.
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

      <section className="mt-6 ink-card p-5 sm:p-6">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-sm font-semibold">Your setup</h2>
            <p className="mt-1 text-xs leading-relaxed text-paper/45">
              This is the local profile your planner, pet and study shelf read from.
            </p>
          </div>
          <span className="text-[10px] text-paper/25">{profile?.klass ?? "Class not set"}</span>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <label className="block">
            <span className="text-xs text-paper/45">Display name</span>
            <input
              value={name}
              onChange={(event) => setName(event.target.value.slice(0, 40))}
              placeholder="Bhai"
              autoComplete="nickname"
              className="mt-1.5 h-11 w-full rounded-2xl border border-line bg-ink px-4 text-sm text-paper outline-none transition focus:border-lime"
            />
          </label>
          <label className="block">
            <span className="text-xs text-paper/45">Target exam</span>
            <select
              value={targetExam}
              onChange={(event) => setTargetExam(event.target.value)}
              className="mt-1.5 h-11 w-full rounded-2xl border border-line bg-ink px-3 text-sm text-paper outline-none transition focus:border-lime"
            >
              {exams.map((exam) => (
                <option key={exam.slug} value={exam.slug}>
                  {exam.name}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="text-xs text-paper/45">Attempt year</span>
            <input
              value={attemptYear}
              onChange={(event) => setAttemptYear(event.target.value.replace(/\D/g, "").slice(0, 4))}
              inputMode="numeric"
              placeholder="2027"
              className="mt-1.5 h-11 w-full rounded-2xl border border-line bg-ink px-4 text-sm text-paper outline-none transition focus:border-lime"
            />
          </label>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <Button onClick={saveProfile} disabled={!name.trim()} size="md">
            Save profile
          </Button>
          {profileSaved ? <span className="text-[11px] font-semibold text-lime">Saved</span> : null}
        </div>
      </section>

      {!cloudConfigured ? (
        <section className="mt-6 ink-card p-5 sm:p-6">
          <div className="flex items-start gap-3">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-lime/10 text-lime">
              <Cloud className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-sm font-semibold">Offline mode</h2>
              <p className="mt-1 text-xs leading-relaxed text-paper/45">
                Everything works normally. Your progress stays on this device until sign-in becomes available.
              </p>
            </div>
          </div>
        </section>
      ) : sessionEmail ? (
        <section className="mt-6 ink-card p-5 sm:p-6">
          <div className="flex items-center gap-2">
            <Cloud className="h-4 w-4 text-lime" />
            <p className="truncate text-sm font-semibold">{sessionEmail}</p>
          </div>

          <p className="mt-3 text-xs leading-relaxed text-paper/45">
            Your progress saves in the background. Nothing to manage here.
          </p>

          <button
            type="button"
            onClick={signOut}
            disabled={busy !== "idle"}
            className="mt-5 inline-flex items-center gap-1.5 text-xs text-paper/40 transition hover:text-paper"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign out
          </button>
        </section>
      ) : (
        <section className="mt-6 ink-card p-5 sm:p-6">
          <div className="flex items-center gap-2">
            <Cloud className="h-4 w-4 text-lime" />
            <h2 className="text-sm font-semibold">Keep your progress everywhere</h2>
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-paper/45">
            Google or email. Once you sign in, everything saves in the background.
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

      {message ? (
        <p className="mt-4 rounded-2xl border border-lime/30 bg-lime/10 px-4 py-3 text-xs text-lime">{message}</p>
      ) : null}
      {error ? (
        <p className="mt-4 flex items-start gap-2 rounded-2xl border border-paper/20 bg-paper/5 px-4 py-3 text-xs text-paper/60">
          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          {error}
        </p>
      ) : null}

      <UpdateStatus />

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
