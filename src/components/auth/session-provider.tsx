"use client";

import { createContext, useContext, useEffect, useState } from "react";
import type { Session, SupabaseClient } from "@supabase/supabase-js";
import { cloudConfigured, getSupabase } from "@/lib/supabase";

type SessionState = {
  ready: boolean;
  session: Session | null;
  supabase: SupabaseClient | null;
};

const SessionContext = createContext<SessionState>({
  ready: false,
  session: null,
  supabase: null,
});

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const [supabase] = useState<SupabaseClient | null>(() => getSupabase());
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(() => !cloudConfigured);

  useEffect(() => {
    let active = true;

    if (!supabase) {
      Promise.resolve().then(() => {
        if (active) setReady(true);
      });
      return () => {
        active = false;
      };
    }

    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (!active) return;
        setSession(data.session);
        setReady(true);
      })
      .catch(() => {
        if (!active) return;
        setSession(null);
        setReady(true);
      });

    const { data } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (active) setSession(nextSession);
    });

    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, [supabase]);

  return (
    <SessionContext.Provider value={{ ready, session, supabase }}>{children}</SessionContext.Provider>
  );
}

export function useSession() {
  return useContext(SessionContext);
}
