"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { useSession } from "@/components/auth/session-provider";
import { useStore } from "@/lib/store";
import { pushProgress, reconcileProgress, snapshotFromStore } from "@/lib/sync";

type Status = "idle" | "saving" | "saved" | "error";

type CloudSyncValue = {
  ready: boolean;
  status: Status;
  message: string | null;
  syncNow: () => Promise<void>;
};

const CloudSyncContext = createContext<CloudSyncValue>({
  ready: true,
  status: "idle",
  message: null,
  syncNow: async () => undefined,
});

const localUpdatedAtKey = "padhle:local-updated-at";

export function CloudSyncProvider({ children }: { children: React.ReactNode }) {
  const { ready: sessionReady, session, supabase } = useSession();
  const userId = session?.user.id ?? null;
  const [reconciledUser, setReconciledUser] = useState<string | null>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState<string | null>(null);
  const reconciled = useRef<string | null>(null);
  const suppressing = useRef(false);
  const timer = useRef<number | null>(null);
  const lastSynced = useRef<string>("");
  const ready = !sessionReady || !userId || !supabase || reconciledUser === userId;

  useEffect(() => {
    const unsubscribe = useStore.subscribe(() => {
      if (suppressing.current) return;
      window.localStorage.setItem(localUpdatedAtKey, String(Date.now()));
    });
    return unsubscribe;
  }, []);

  const saveNow = useCallback(async (id: string, force = false) => {
    const serialized = JSON.stringify(snapshotFromStore());
    if (!force && serialized === lastSynced.current) {
      setStatus("saved");
      return;
    }

    suppressing.current = true;
    setStatus("saving");
    try {
      await pushProgress(id);
      lastSynced.current = serialized;
      window.localStorage.setItem(localUpdatedAtKey, String(Date.now()));
      setMessage(null);
      setStatus("saved");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Auto-save could not finish. Local save is still here.");
      setStatus("error");
    } finally {
      suppressing.current = false;
    }
  }, []);

  useEffect(() => {
    if (!sessionReady || !userId || !supabase) return;
    if (reconciled.current === userId) return;
    reconciled.current = userId;
    suppressing.current = true;
    let cancelled = false;

    void (async () => {
      setStatus("saving");
      try {
        const stored = Number(window.localStorage.getItem(localUpdatedAtKey) ?? 0);
        const localUpdatedAt = Number.isFinite(stored) ? stored : 0;
        const result = await reconcileProgress(userId, localUpdatedAt);
        lastSynced.current = JSON.stringify(snapshotFromStore());
        setMessage(
          result === "pushed-local"
            ? "This device's save went to your account."
            : "Your account's save was restored here.",
        );
      } catch (error) {
        setMessage(error instanceof Error ? error.message : "Auto-sync could not finish. Local save is still here.");
        setStatus("error");
      } finally {
        suppressing.current = false;
        if (!cancelled) {
          setStatus((current) => (current === "error" ? "error" : "saved"));
          setReconciledUser(userId);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [sessionReady, userId, supabase]);

  useEffect(() => {
    if (!ready || !userId || !supabase) return;

    const unsubscribe = useStore.subscribe(() => {
      if (suppressing.current || reconciled.current !== userId) return;
      if (timer.current) window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => {
        void saveNow(userId);
      }, 1200);
    });

    return () => {
      unsubscribe();
      if (timer.current) window.clearTimeout(timer.current);
    };
  }, [ready, userId, supabase, saveNow]);

  const syncNow = useCallback(async () => {
    if (!userId) return;
    await saveNow(userId, true);
  }, [userId, saveNow]);

  const value = useMemo(() => ({ ready, status, message, syncNow }), [ready, status, message, syncNow]);

  return <CloudSyncContext.Provider value={value}>{children}</CloudSyncContext.Provider>;
}

export function useCloudSync() {
  return useContext(CloudSyncContext);
}
