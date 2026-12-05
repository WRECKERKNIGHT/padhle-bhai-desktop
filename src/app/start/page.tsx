"use client";

import { useEffect, useMemo, useRef } from "react";
import { useRouter } from "next/navigation";
import { useCloudSync } from "@/components/auth/cloud-sync-provider";
import { useSession } from "@/components/auth/session-provider";
import { Logo } from "@/components/brand/logo";
import { appAuthLink, hasAuthLinkParams } from "@/lib/auth-link";
import { isCapacitorNative } from "@/lib/native/platform";
import { destinationFor } from "@/lib/routes";
import { useStore } from "@/lib/store";
import { cloudConfigured } from "@/lib/supabase";
import { useMounted } from "@/lib/use-mounted";

export default function StartPage() {
  const router = useRouter();
  const mounted = useMounted();
  const { ready, session } = useSession();
  const { ready: cloudReady } = useCloudSync();
  const profile = useStore((state) => state.profile);
  const planner = useStore((state) => state.planner);
  const tourSeenAt = useStore((state) => state.tourSeenAt);
  const guestMode = useStore((state) => state.guestMode);
  const resuming = useRef(false);
  const authFallback =
    mounted && hasAuthLinkParams(window.location.href) ? appAuthLink(window.location.href) : null;

  const target = useMemo(
    () =>
      destinationFor({
        profile,
        planner,
        tourSeenAt,
        guestMode: guestMode || !cloudConfigured,
        signedIn: Boolean(session),
      }),
    [profile, planner, tourSeenAt, guestMode, session],
  );

  useEffect(() => {
    if (!mounted || !ready || !cloudReady) return;
    if (authFallback && !session && !isCapacitorNative()) return;
    if (resuming.current) return;
    resuming.current = true;

    const state = useStore.getState();
    router.replace(
      destinationFor({
        profile: state.profile,
        planner: state.planner,
        tourSeenAt: state.tourSeenAt,
        guestMode: state.guestMode || !cloudConfigured,
        signedIn: Boolean(session),
      }),
    );
  }, [mounted, ready, cloudReady, session, router, authFallback]);

  return (
    <main className="grid min-h-dvh place-items-center bg-ink px-6 pb-[env(safe-area-inset-bottom)] pt-[env(safe-area-inset-top)]">
      <div className="flex flex-col items-center text-center">
        <Logo />
        <div className="mt-6 h-9 w-9 animate-spin rounded-full border-2 border-paper/15 border-t-lime" />
        <p className="mt-4 text-xs text-paper/35">
          {target === "/signup" ? "Account set up kar rahe hain..." : "Resuming your desk..."}
        </p>
        {authFallback && !isCapacitorNative() ? (
          <div className="mt-6 max-w-xs">
            <p className="text-xs leading-relaxed text-paper/45">
              Browser mein atak gaya? Sign-in app ke andar complete karo.
            </p>
            <a
              href={authFallback}
              className="mt-3 inline-flex h-11 items-center justify-center rounded-full bg-lime px-5 text-sm font-semibold text-ink"
            >
              Open in PADHLE MITTAR
            </a>
          </div>
        ) : null}
      </div>
    </main>
  );
}
