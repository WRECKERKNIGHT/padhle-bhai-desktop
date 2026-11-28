import type { Session } from "@supabase/supabase-js";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { isDeskSnapshot, pushDeskProgress, reconcileDeskProgress } from "../lib/deskSync";
import { cloudConfigured, getSupabase } from "../lib/supabase";
import type { DeskSnapshot } from "./useStudyDesk";
import type { useStudyDesk } from "./useStudyDesk";

type DeskController = ReturnType<typeof useStudyDesk>;
type Status = "idle" | "saving" | "saved" | "error";

export type DeskSyncController = {
  configured: boolean;
  ready: boolean;
  status: Status;
  message: string | null;
  session: Session | null;
  email: string;
  setEmail: (value: string) => void;
  code: string;
  setCode: (value: string) => void;
  busy: "idle" | "sending" | "verifying" | "signing-out";
  otpSent: boolean;
  authError: string | null;
  sendCode: () => Promise<void>;
  verifyCode: () => Promise<void>;
  signOut: () => Promise<void>;
  syncNow: () => Promise<void>;
};

export function useDeskSync(desk: DeskController): DeskSyncController {
  const [session, setSession] = useState<Session | null>(null);
  const [authReady, setAuthReady] = useState(!cloudConfigured);
  const [syncedUser, setSyncedUser] = useState<string | null>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState<DeskSyncController["busy"]>("idle");
  const [otpSent, setOtpSent] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const deskRef = useRef(desk);
  const reconciled = useRef<string | null>(null);
  const suppressing = useRef(false);
  const lastSynced = useRef("");

  const ready = authReady && (!session || syncedUser === session.user.id);

  useEffect(() => {
    deskRef.current = desk;
  }, [desk]);

  const snapshotOf = useCallback(() => {
    const current = deskRef.current;
    return {
      profile: current.profile,
      planner: current.planner,
      notes: current.notes,
      focusMinutes: current.focusMinutes,
      practiceSessions: current.practiceSessions,
      updatedAt: current.updatedAt,
    } satisfies DeskSnapshot;
  }, []);

  useEffect(() => {
    const client = getSupabase();
    if (!client) return;
    let active = true;
    client.auth
      .getSession()
      .then(({ data }) => {
        if (!active) return;
        setSession(data.session);
        setAuthReady(true);
      })
      .catch(() => {
        if (active) setAuthReady(true);
      });
    const { data } = client.auth.onAuthStateChange((_event, next) => {
      if (active) setSession(next);
    });
    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, []);

  const saveNow = useCallback(
    async (userId: string) => {
      const client = getSupabase();
      if (!client) return;
      const snapshot = snapshotOf();
      const serialized = JSON.stringify(snapshot);
      if (serialized === lastSynced.current) {
        setStatus("saved");
        return;
      }
      suppressing.current = true;
      setStatus("saving");
      try {
        await pushDeskProgress(userId, snapshot);
        lastSynced.current = serialized;
        setMessage(null);
        setStatus("saved");
      } catch (error) {
        setMessage(error instanceof Error ? error.message : "Auto-save could not finish. Local save is still here.");
        setStatus("error");
      } finally {
        suppressing.current = false;
      }
    },
    [snapshotOf],
  );

  useEffect(() => {
    const client = getSupabase();
    if (!authReady || !session || !client) return;
    const userId = session.user.id;
    if (reconciled.current === userId) return;
    reconciled.current = userId;
    suppressing.current = true;
    let cancelled = false;

    void (async () => {
      setStatus("saving");
      try {
        const snapshot = snapshotOf();
        const result = await reconcileDeskProgress(userId, snapshot, snapshot.updatedAt);
        if (result.action === "restored-cloud" && isDeskSnapshot(result.snapshot)) {
          deskRef.current.applySnapshot(result.snapshot);
          setMessage("Your account's save was restored here.");
        } else {
          setMessage("This device's save went to your account.");
        }
        lastSynced.current = JSON.stringify(snapshotOf());
      } catch (error) {
        setMessage(error instanceof Error ? error.message : "Auto-sync could not finish. Local save is still here.");
        setStatus("error");
      } finally {
        suppressing.current = false;
        if (!cancelled) {
          setStatus((current) => (current === "error" ? "error" : "saved"));
          setSyncedUser(userId);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [authReady, session, snapshotOf]);

  useEffect(() => {
    if (!ready || !session || suppressing.current || reconciled.current !== session.user.id) return;
    if (JSON.stringify(snapshotOf()) === lastSynced.current) return;
    const timer = window.setTimeout(() => {
      void saveNow(session.user.id);
    }, 1200);
    return () => window.clearTimeout(timer);
  }, [ready, session, desk.updatedAt, saveNow, snapshotOf]);

  const sendCode = useCallback(async () => {
    const client = getSupabase();
    if (!client || !email.trim()) return;
    setBusy("sending");
    setAuthError(null);
    setMessage(null);
    try {
      const { error } = await client.auth.signInWithOtp({
        email: email.trim(),
        options: { shouldCreateUser: true },
      });
      if (error) throw new Error(error.message);
      setOtpSent(true);
      setMessage("Email bheja. Ab 6-digit code daalo.");
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : "Email bhejne mein dikkat aayi.");
    } finally {
      setBusy("idle");
    }
  }, [email]);

  const verifyCode = useCallback(async () => {
    const client = getSupabase();
    if (!client || !email.trim() || code.trim().length < 6) return;
    setBusy("verifying");
    setAuthError(null);
    try {
      const { error } = await client.auth.verifyOtp({ email: email.trim(), token: code.trim(), type: "email" });
      if (error) throw new Error(error.message);
      setOtpSent(false);
      setCode("");
      setMessage("Signed in. Your desk is syncing...");
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : "Code check nahi ho paya.");
    } finally {
      setBusy("idle");
    }
  }, [email, code]);

  const signOut = useCallback(async () => {
    const client = getSupabase();
    if (!client) return;
    setBusy("signing-out");
    const { error } = await client.auth.signOut();
    if (error) setAuthError(error.message);
    else {
      reconciled.current = null;
      setSyncedUser(null);
      setSession(null);
      setMessage("Signed out. Local desk is still here.");
    }
    setBusy("idle");
  }, []);

  const syncNow = useCallback(async () => {
    if (!session) return;
    lastSynced.current = "";
    await saveNow(session.user.id);
  }, [session, saveNow]);

  return useMemo(
    () => ({
      configured: cloudConfigured,
      ready,
      status,
      message,
      session,
      email,
      setEmail,
      code,
      setCode,
      busy,
      otpSent,
      authError,
      sendCode,
      verifyCode,
      signOut,
      syncNow,
    }),
    [ready, status, message, session, email, code, busy, otpSent, authError, sendCode, verifyCode, signOut, syncNow],
  );
}
