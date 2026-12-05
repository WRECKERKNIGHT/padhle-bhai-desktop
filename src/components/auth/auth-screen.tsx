"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  Check,
  KeyRound,
  Link2,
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
import { completeAuthFromUrl } from "@/lib/auth-link";
import { destinationFor } from "@/lib/routes";
import { useStore } from "@/lib/store";
import { cloudConfigured } from "@/lib/supabase";
import { useMounted } from "@/lib/use-mounted";
import { cn } from "@/lib/utils";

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

  const [method, setMethod] = useState<"link" | "password">("link");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [token, setToken] = useState("");
  const [pastedLink, setPastedLink] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState<"idle" | "sending" | "verifying" | "password">("idle");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(() => {
    if (typeof window === "undefined") return null;
    const stored = window.sessionStorage.getItem("padhle:auth-error");
    window.sessionStorage.removeItem("padhle:auth-error");
    return stored;
  });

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
      setMessage("Email bheja. Link isi phone par kholo — app mein wapas aa jayega. Code ho to neeche daalo.");
    } catch (sendFailure) {
      setError(sendFailure instanceof Error ? sendFailure.message : "Email bhejne mein dikkat aayi.");
    } finally {
      setBusy("idle");
    }
  }

  async function completePastedLink() {
    if (!pastedLink.trim()) return;
    setBusy("verifying");
    setError(null);
    setMessage(null);
    try {
      const result = await completeAuthFromUrl(pastedLink);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setPastedLink("");
      setMessage("Signed in. Progress load ho raha hai...");
    } catch (linkFailure) {
      setError(linkFailure instanceof Error ? linkFailure.message : "Link check nahi ho paya.");
    } finally {
      setBusy("idle");
    }
  }

  async function passwordAuth() {
    if (!supabase || !email.trim() || password.length < 6) return;
    setBusy("password");
    setError(null);
    setMessage(null);
    try {
      const emailRedirectTo =
        typeof window === "undefined" ? undefined : `${window.location.origin}/start`;
      if (isSignup) {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: { emailRedirectTo },
        });
        if (signUpError) {
          setError(signUpError.message);
          return;
        }
        if (!data.session) {
          setMessage(
            "Account ban gaya. Inbox mein confirm link kholo — link seedha app mein aayega. Uske baad password se sign in kar sakte ho.",
          );
          return;
        }
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (signInError) {
          setError(
            signInError.message.toLowerCase().includes("email not confirmed")
              ? "Pehle email confirm karo. Inbox ka link kholo, phir password se sign in karo."
              : signInError.message,
          );
          return;
        }
      }
      setMessage("Signed in. Progress load ho raha hai...");
    } catch (passwordFailure) {
      setError(passwordFailure instanceof Error ? passwordFailure.message : "Password sign-in failed.");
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
    <main className="min-h-dvh bg-ink pb-[env(safe-area-inset-bottom)] pt-[env(safe-area-inset-top)]">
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
                  ? "Account banao to progress, mistakes aur notes har device par apne aap milein. Pehle try bhi kar sakte ho."
                  : "Tumhara progress, mistakes, notes aur pet — sab wahi milega. Sign in karte hi sab background mein save hota hai."}
            </p>
            <ul className="mt-7 space-y-2.5">
              {[
                "Email link or password — your choice",
                "Links return to the app, not a dead-end browser",
                "Pehle try karo, account baad mein",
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
              {method === "password"
                ? isSignup
                  ? "Password set karo."
                  : "Password se sign in."
                : isSignup
                  ? "Pehle account banao."
                  : "No password. Just email."}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-paper/45">
              {method === "password"
                ? "Email + password. Pehli baar confirm karna padega, uske baad seedha app ke andar sign in."
                : isSignup
                  ? "Google ya email link. Naya account khud ban jayega. Guest rehna hai? Neeche link hai."
                  : "Email link ya 6-digit code — jo inbox mein aaye. Naya email hai? Account khud ban jayega."}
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
                      {profile.name} · {profile.klass}. Sign in karo to yahi progress har device par apne aap milega.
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
                    <span className="text-[10px] uppercase tracking-widest text-paper/25">or use email</span>
                    <span className="h-px flex-1 bg-line" />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-1 rounded-2xl border border-line bg-ink-2 p-1" role="tablist" aria-label="Email sign-in method">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={method === "link"}
                    onClick={() => setMethod("link")}
                    className={cn(
                      "inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition",
                      method === "link" ? "bg-lime text-ink" : "text-paper/50 hover:text-paper",
                    )}
                  >
                    <Mail className="h-3.5 w-3.5" /> Email link
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={method === "password"}
                    onClick={() => setMethod("password")}
                    className={cn(
                      "inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition",
                      method === "password" ? "bg-lime text-ink" : "text-paper/50 hover:text-paper",
                    )}
                  >
                    <KeyRound className="h-3.5 w-3.5" /> Password
                  </button>
                </div>

                <label className="mt-4 block">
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

                {method === "link" ? (
                  <>
                    <Button
                      onClick={sendCode}
                      disabled={!email.trim() || busy !== "idle"}
                      size="lg"
                      className="mt-3 w-full"
                    >
                      {busy === "sending" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Mail className="h-4 w-4" />}
                      {busy === "sending" ? "Email bhej rahe hain..." : "Email me a sign-in link"}
                    </Button>

                    <details className="mt-4 rounded-2xl border border-line bg-ink-2 px-4 py-3">
                      <summary className="flex cursor-pointer list-none items-center gap-2 text-xs font-semibold text-paper/60 [&::-webkit-details-marker]:hidden">
                        <Link2 className="h-3.5 w-3.5 text-lime" />
                        Link browser mein khula? Paste it here
                      </summary>
                      <p className="mt-2 text-[11px] leading-relaxed text-paper/35">
                        Email ka link copy karo aur yahan paste karo. App isi mein sign in complete karega.
                      </p>
                      <textarea
                        value={pastedLink}
                        onChange={(event) => setPastedLink(event.target.value)}
                        rows={3}
                        placeholder="https://.../auth/v1/verify?token=..."
                        className="mt-2 w-full resize-none rounded-xl border border-line bg-ink px-3 py-2 text-xs text-paper outline-none transition placeholder:text-paper/20 focus:border-lime"
                      />
                      <Button
                        onClick={completePastedLink}
                        disabled={!pastedLink.trim() || busy !== "idle"}
                        variant="outline"
                        size="sm"
                        className="mt-2 w-full"
                      >
                        {busy === "verifying" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Link2 className="h-3.5 w-3.5" />}
                        Open link in app
                      </Button>
                    </details>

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
                          Link isi device par kholo; app khud wapas aayega. Code ho to upar daalo.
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
                  </>
                ) : (
                  <>
                    <label className="mt-3 block">
                      <span className="text-xs text-paper/45">Password</span>
                      <input
                        type="password"
                        value={password}
                        onChange={(event) => setPassword(event.target.value)}
                        placeholder="At least 6 characters"
                        autoComplete={isSignup ? "new-password" : "current-password"}
                        className="mt-1.5 h-12 w-full rounded-2xl border border-line bg-ink-2 px-4 text-sm text-paper outline-none transition placeholder:text-paper/20 focus:border-lime"
                      />
                    </label>
                    <Button
                      onClick={passwordAuth}
                      disabled={!email.trim() || password.length < 6 || busy !== "idle"}
                      size="lg"
                      className="mt-3 w-full"
                    >
                      {busy === "password" ? <Loader2 className="h-4 w-4 animate-spin" /> : <KeyRound className="h-4 w-4" />}
                      {busy === "password" ? "Checking..." : isSignup ? "Create account with password" : "Sign in with password"}
                    </Button>
                    <button
                      type="button"
                      onClick={() => setMethod("link")}
                      className="mt-3 inline-flex items-center gap-1.5 text-[11px] text-paper/35 transition hover:text-lime"
                    >
                      <Mail className="h-3 w-3" /> Email link use karo
                    </button>
                  </>
                )}

                <div className="mt-6 border-t border-line pt-5">
                  <button
                    type="button"
                    onClick={continueAsGuest}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-paper/55 transition hover:text-lime"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    Continue without an account
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                  <p className="mt-2 text-[10px] leading-relaxed text-paper/25">
                    Try karke dekho. Account banate hi tumhara progress apne aap transfer ho jayega.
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
              Start without an account
            </button>
          </p>
        </section>
      </div>
    </main>
  );
}
