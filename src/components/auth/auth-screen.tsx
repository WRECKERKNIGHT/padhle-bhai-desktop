"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  Check,
  Loader2,
  LockKeyhole,
  Mail,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { GoogleAuthButton } from "@/components/auth/google-button";
import { useCloudSync } from "@/components/auth/cloud-sync-provider";
import { useSession } from "@/components/auth/session-provider";
import { Logo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { destinationFor } from "@/lib/routes";
import { useStore } from "@/lib/store";
import { cloudConfigured } from "@/lib/supabase";
import { useMounted } from "@/lib/use-mounted";

type Mode = "signup" | "login";

export function AuthScreen({ mode }: { mode: Mode }) {
  const router = useRouter();
  const mounted = useMounted();
  const { ready, session, supabase } = useSession();
  const { ready: cloudReady } = useCloudSync();
  const profile = useStore((state) => state.profile);
  const planner = useStore((state) => state.planner);
  const tourSeenAt = useStore((state) => state.tourSeenAt);
  const startGuest = useStore((state) => state.startGuest);

  const [email, setEmail] = useState("");
  const [token, setToken] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState<"idle" | "sending" | "verifying">("idle");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const signedInEmail = session?.user.email ?? null;
  const isSignup = mode === "signup";
  const resuming = useRef(false);

  useEffect(() => {
    if (!mounted || !ready || !cloudReady || !session || !signedInEmail) return;
    if (resuming.current) return;
    resuming.current = true;

    const state = useStore.getState();
    router.replace(
      destinationFor({
        profile: state.profile,
        planner: state.planner,
        tourSeenAt: state.tourSeenAt,
        guestMode: state.guestMode,
        signedIn: true,
      }),
    );
  }, [mounted, ready, cloudReady, session, signedInEmail, router]);

  function continueAsGuest() {
    startGuest();
    router.push(destinationFor({ profile, planner, tourSeenAt, guestMode: true, signedIn: false }));
  }

  function continueOnDevice() {
    startGuest();
    router.push(destinationFor({ profile, planner, tourSeenAt, guestMode: true, signedIn: false }));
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
            typeof window === "undefined" ? undefined : `${window.location.origin}/start`,
        },
      });
      if (sendError) {
        setError(sendError.message);
        return;
      }
      setSent(true);
      setMessage("Email bheja. Neeche 6-digit code daalo — phone par yahi sabse reliable hai.");
    } catch (sendFailure) {
      setError(sendFailure instanceof Error ? sendFailure.message : "Email bhejne mein dikkat aayi.");
    } finally {
      setBusy("idle");
    }
  }

  async function verifyCode() {
    if (!supabase || !email.trim() || token.length < 6) return;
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
      setMessage("Signed in. Progress load ho raha hai...");
    } catch (verifyFailure) {
      setError(verifyFailure instanceof Error ? verifyFailure.message : "Code check nahi ho paya.");
    } finally {
      setBusy("idle");
    }
  }

  const loading = !mounted || !ready;

  return (
    <main className="min-h-dvh bg-ink">
      <div className="grid min-h-dvh lg:grid-cols-[1.05fr_0.95fr]">
        <section className="relative hidden overflow-hidden border-r border-line p-10 lg:flex lg:flex-col lg:justify-between">
          <div className="pointer-events-none absolute inset-0 grid-lines opacity-60" />
          <div className="pointer-events-none absolute -left-24 top-1/3 h-72 w-72 rounded-full bg-lime/10 blur-[100px]" />
          <div className="relative">
            <Link href="/" aria-label="PADHLE MITTAR home">
              <Logo />
            </Link>
          </div>
          <div className="relative max-w-lg">
            <p className="mono-label text-lime">{isSignup ? "First step" : "Welcome back"}</p>
            <h1 className="display mt-4 text-6xl">
              {isSignup ? (
                <>
                  Account pehle.
                  <br />
                  <span className="serif italic text-lime">Padhai baad mein.</span>
                </>
              ) : (
                <>
                  Padhne wapas
                  <br />
                  <span className="serif italic text-lime">aa ja.</span>
                </>
              )}
            </h1>
            <p className="mt-5 max-w-md text-[15px] leading-relaxed text-paper/50">
              {isSignup
                ? "Ek account banao so progress, mistakes aur notes samne wale device par bhi milein. Ya guest ban ke sirf is device par chalao."
                : "Tumhara progress, mistakes, notes aur pet — sab wahi milega. Sign in sirf sync, 1v1 aur doubt history ke liye hai."}
            </p>
            <ul className="mt-7 space-y-2.5">
              {[
                "Email-only, no password to forget",
                "6-digit code in-app; magic link optional",
                "Local-first: guest mode bhi chalta hai",
                "No phone number, no public profile",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2 text-xs text-paper/50">
                  <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-lime" strokeWidth={3} />
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <p className="relative text-[10px] text-paper/25">PADHLE MITTAR / independent exam-prep desk</p>
        </section>

        <section className="flex flex-col px-5 py-6 sm:px-10 lg:px-16 lg:py-10">
          <div className="flex items-center justify-between gap-3">
            <Link href="/" className="lg:hidden" aria-label="PADHLE MITTAR home">
              <Logo />
            </Link>
            <Link
              href={isSignup ? "/login" : "/signup"}
              className="ml-auto inline-flex items-center gap-1 text-xs text-paper/40 hover:text-paper"
            >
              {isSignup ? "Already have an account?" : "New here?"} {isSignup ? "Sign in" : "Sign up"}
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="my-auto w-full max-w-md self-center py-10">
            <p className="mono-label text-lime">{isSignup ? "Create account" : "Sign in"}</p>
            <h2 className="display mt-2 text-4xl">
              {isSignup ? "Pehle account banao." : "No password. Just email."}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-paper/45">
              {isSignup
                ? "Google ya email code. Naya account khud ban jayega. Guest rehna hai? Neeche link hai."
                : "Magic link ya 6-digit code — jo inbox mein aaye. Naya email hai? Account khud ban jayega."}
            </p>

            {loading || Boolean(signedInEmail) ? (
              <div className="mt-6 grid min-h-52 place-items-center rounded-3xl border border-line bg-ink-2">
                <div className="h-9 w-9 animate-spin rounded-full border-2 border-paper/15 border-t-lime" />
              </div>
            ) : !cloudConfigured ? (
              <div className="mt-6 rounded-3xl border border-line bg-ink-2 p-5">
                <div className="flex items-start gap-3">
                  <LockKeyhole className="mt-0.5 h-4 w-4 shrink-0 text-lime" />
                  <div>
                    <p className="text-sm font-semibold">Login abhi local mode mein hai.</p>
                    <p className="mt-1.5 text-xs leading-relaxed text-paper/45">
                      Supabase keys add hone tak account optional hai. Progress is browser mein save rahega.
                    </p>
                  </div>
                </div>
                <Button onClick={continueAsGuest} size="md" className="mt-4 w-full">
                  Continue without an account <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            ) : signedInEmail ? (
              <div className="mt-6 rounded-3xl border border-lime/25 bg-lime/[0.05] p-5">
                <p className="mono-label text-lime">Signed in</p>
                <p className="mt-2 truncate text-sm font-semibold">{signedInEmail}</p>
                <p className="mt-1 text-xs text-paper/45">Resuming your saved setup...</p>
              </div>
            ) : (
              <>
                {profile ? (
                  <div className="mt-6 rounded-3xl border border-line bg-ink-2 p-4">
                    <p className="text-sm font-semibold">This device already has progress.</p>
                    <p className="mt-1 text-xs text-paper/45">
                      {profile.name} · {profile.klass}. Sign in only if you want cloud sync.
                    </p>
                    <Button onClick={continueOnDevice} variant="outline" size="sm" className="mt-3">
                      Continue on this device <ArrowRight className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                ) : null}

                <div className="mt-6">
                  <GoogleAuthButton redirectPath="/start" label="Continue with Google" onError={setError} />
                  <div className="my-4 flex items-center gap-3">
                    <span className="h-px flex-1 bg-line" />
                    <span className="text-[10px] uppercase tracking-widest text-paper/25">or email</span>
                    <span className="h-px flex-1 bg-line" />
                  </div>
                </div>

                <label className="block">
                  <span className="text-xs text-paper/45">Email</span>
                  <input
                    type="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="you@example.com"
                    autoComplete="email"
                    className="mt-1.5 h-12 w-full rounded-2xl border border-line bg-ink-2 px-4 text-sm text-paper outline-none transition placeholder:text-paper/20 focus:border-lime"
                  />
                </label>

                <Button
                  onClick={sendCode}
                  disabled={!email.trim() || busy !== "idle"}
                  size="lg"
                  className="mt-3 w-full"
                >
                  {busy === "sending" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Mail className="h-4 w-4" />}
                  {busy === "sending" ? "Code bhej rahe hain..." : "Send my 6-digit code"}
                </Button>

                {sent ? (
                  <div className="mt-5 border-t border-line pt-5">
                    <label className="block">
                      <span className="text-xs text-paper/45">6-digit code from the email</span>
                      <input
                        value={token}
                        onChange={(event) => setToken(event.target.value.replace(/\D/g, "").slice(0, 6))}
                        inputMode="numeric"
                        autoComplete="one-time-code"
                        placeholder="000000"
                        className="mt-1.5 h-12 w-full rounded-2xl border border-line bg-ink-2 px-4 font-mono text-base tracking-[0.35em] text-paper outline-none transition placeholder:text-paper/20 focus:border-lime"
                      />
                    </label>
                    <Button
                      onClick={verifyCode}
                      disabled={token.length < 6 || busy !== "idle"}
                      size="lg"
                      className="mt-3 w-full"
                    >
                      {busy === "verifying" ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <ArrowRight className="h-4 w-4" />
                      )}
                      {busy === "verifying" ? "Checking..." : isSignup ? "Create my account" : "Sign in"}
                    </Button>
                    <p className="mt-3 text-[11px] leading-relaxed text-paper/35">
                      Magic link bhi inbox mein hai. Use this device par kholo, warna code hi daalo.
                    </p>
                    <button
                      type="button"
                      onClick={sendCode}
                      disabled={busy !== "idle"}
                      className="mt-2 text-[11px] text-paper/35 transition hover:text-lime"
                    >
                      Email nahi aaya? Dobara bhej
                    </button>
                  </div>
                ) : null}

                <div className="mt-6 border-t border-line pt-5">
                  <button
                    type="button"
                    onClick={continueAsGuest}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-paper/55 transition hover:text-lime"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    Continue as guest (local-only)
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                  <p className="mt-2 text-[10px] leading-relaxed text-paper/25">
                    Guest progress is device-only. You can link an account later from Account &amp; sync.
                  </p>
                </div>
              </>
            )}

            {message ? (
              <p className="mt-4 flex items-start gap-2 rounded-2xl border border-lime/25 bg-lime/[0.06] px-4 py-3 text-xs leading-relaxed text-lime">
                <Mail className="mt-0.5 h-3.5 w-3.5 shrink-0" /> {message}
              </p>
            ) : null}
            {error ? (
              <p className="mt-4 flex items-start gap-2 rounded-2xl border border-paper/20 bg-paper/5 px-4 py-3 text-xs leading-relaxed text-paper/60">
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" /> {error}
              </p>
            ) : null}

            <p className="mt-6 flex items-start gap-2 text-[10px] leading-relaxed text-paper/25">
              <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-lime/50" />
              Sign in karne se you agree to the{" "}
              <Link href="/terms" className="text-paper/45 underline-offset-2 hover:text-lime hover:underline">
                terms
              </Link>{" "}
              and{" "}
              <Link href="/privacy" className="text-paper/45 underline-offset-2 hover:text-lime hover:underline">
                privacy policy
              </Link>
              . No ads, no ranks, no public profile.
            </p>
          </div>

          <p className="text-center text-[10px] text-paper/20 lg:text-left">
            Try first without an account.{" "}
            <button type="button" onClick={continueAsGuest} className="text-paper/40 hover:text-lime">
              Start in guest mode
            </button>
          </p>
        </section>
      </div>
    </main>
  );
}
