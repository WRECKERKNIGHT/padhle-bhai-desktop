"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { useSession } from "@/components/auth/session-provider";
import { useStore } from "@/lib/store";
import { pushProgress, reconcileProgress, snapshotFromStore } from "@/lib/sync";

type CloudSyncValue = {
  ready: boolean;
};

const CloudSyncContext = createContext<CloudSyncValue>({ ready: true });

const localUpdatedAtKey = "padhle:local-updated-at";
const retryBaseDelay = 1500;
const retryMaxDelay = 30000;
const reconcileTimeout = 8000;

export function CloudSyncProvider({ children }: { children: React.ReactNode }) {
  const { ready: sessionReady, session, supabase } = useSession();
  const userId = session?.user.id ?? null;
  const [reconciledUser, setReconciledUser] = useState<string | null>(null);
  const reconciled = useRef<string | null>(null);
  const canAutoSave = useRef(false);
  const suppressing = useRef(false);
  const saveTimer = useRef<number | null>(null);
  const retryTimer = useRef<number | null>(null);
  const retryAttempts = useRef(0);
  const retryAction = useRef<(() => Promise<void>) | null>(null);
  const lastSynced = useRef("");
  const saveNowRef = useRef<(id: string, force?: boolean) => Promise<void>>(async () => undefined);
  const reconcileRef = useRef<(id: string) => Promise<void>>(async () => undefined);
  const ready = !sessionReady || !userId || !supabase || reconciledUser === userId;

  const clearRetry = useCallback(() => {
    if (retryTimer.current !== null) window.clearTimeout(retryTimer.current);
    retryTimer.current = null;
    retryAction.current = null;
    retryAttempts.current = 0;
  }, []);

  const scheduleRetry = useCallback((action: () => Promise<void>) => {
    if (retryTimer.current !== null) window.clearTimeout(retryTimer.current);
    retryAction.current = action;
    const delay = Math.min(retryMaxDelay, retryBaseDelay * 2 ** retryAttempts.current);
    retryAttempts.current += 1;
    retryTimer.current = window.setTimeout(() => {
      retryTimer.current = null;
      const next = retryAction.current;
      retryAction.current = null;
      if (next) void next();
    }, delay);
  }, []);

  const saveNow = useCallback(
    async (id: string, force = false) => {
      if (reconciled.current !== id || !canAutoSave.current) return;
      const serialized = JSON.stringify(snapshotFromStore());
      if (!force && serialized === lastSynced.current) return;

      suppressing.current = true;
      try {
        await pushProgress(id);
        lastSynced.current = serialized;
        window.localStorage.setItem(localUpdatedAtKey, String(Date.now()));
        clearRetry();
      } catch {
        if (reconciled.current === id) scheduleRetry(() => saveNowRef.current(id, true));
      } finally {
        suppressing.current = false;
      }
    },
    [clearRetry, scheduleRetry],
  );

  const reconcile = useCallback(
    async (id: string) => {
      if (reconciled.current !== id) return;

      suppressing.current = true;
      try {
        const stored = Number(window.localStorage.getItem(localUpdatedAtKey) ?? 0);
        const localUpdatedAt = Number.isFinite(stored) ? stored : 0;
        await reconcileProgress(id, localUpdatedAt);
        lastSynced.current = JSON.stringify(snapshotFromStore());
        canAutoSave.current = true;
        clearRetry();
        setReconciledUser(id);
      } catch {
        canAutoSave.current = false;
        setReconciledUser(id);
        if (reconciled.current === id) scheduleRetry(() => reconcileRef.current(id));
      } finally {
        suppressing.current = false;
      }
    },
    [clearRetry, scheduleRetry],
  );

  useEffect(() => {
    saveNowRef.current = saveNow;
    reconcileRef.current = reconcile;
  }, [saveNow, reconcile]);

  useEffect(() => {
    const unsubscribe = useStore.subscribe(() => {
      if (suppressing.current) return;
      window.localStorage.setItem(localUpdatedAtKey, String(Date.now()));
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!sessionReady || !userId || !supabase) {
      if (!userId) {
        reconciled.current = null;
        canAutoSave.current = false;
        clearRetry();
      }
      return;
    }
    if (reconciled.current === userId) return;

    reconciled.current = userId;
    canAutoSave.current = false;
    clearRetry();
    const timeout = window.setTimeout(() => {
      setReconciledUser((current) => current ?? userId);
    }, reconcileTimeout);
    void reconcile(userId).finally(() => window.clearTimeout(timeout));
    return () => window.clearTimeout(timeout);
  }, [sessionReady, userId, supabase, reconcile, clearRetry]);

  useEffect(() => {
    if (!ready || !userId || !supabase) return;

    const unsubscribe = useStore.subscribe(() => {
      if (suppressing.current || !canAutoSave.current || reconciled.current !== userId) return;
      if (saveTimer.current !== null) window.clearTimeout(saveTimer.current);
      saveTimer.current = window.setTimeout(() => {
        void saveNow(userId);
      }, 800);
    });

    return () => {
      unsubscribe();
      if (saveTimer.current !== null) window.clearTimeout(saveTimer.current);
    };
  }, [ready, userId, supabase, saveNow]);

  useEffect(() => {
    return () => {
      if (saveTimer.current !== null) window.clearTimeout(saveTimer.current);
      if (retryTimer.current !== null) window.clearTimeout(retryTimer.current);
    };
  }, []);

  const value = useMemo(() => ({ ready }), [ready]);

  return <CloudSyncContext.Provider value={value}>{children}</CloudSyncContext.Provider>;
}

export function useCloudSync() {
  return useContext(CloudSyncContext);
}
