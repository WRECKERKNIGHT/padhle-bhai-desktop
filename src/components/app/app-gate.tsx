"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useCloudSync } from "@/components/auth/cloud-sync-provider";
import { useSession } from "@/components/auth/session-provider";
import { useStore } from "@/lib/store";
import { cloudConfigured } from "@/lib/supabase";
import { useMounted } from "@/lib/use-mounted";

function GateOverlay() {
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-ink">
      <div className="h-10 w-10 animate-spin rounded-full border-2 border-paper/15 border-t-lime" />
    </div>
  );
}

export function AppGate({ children }: { children: React.ReactNode }) {
  const mounted = useMounted();
  const router = useRouter();
  const { ready, session } = useSession();
  const { ready: cloudReady } = useCloudSync();
  const profile = useStore((state) => state.profile);
  const planner = useStore((state) => state.planner);
  const tourSeenAt = useStore((state) => state.tourSeenAt);
  const guestMode = useStore((state) => state.guestMode);

  const hasAccess = !cloudConfigured || Boolean(session) || guestMode;
  const readyForAccess = guestMode || (ready && cloudReady);
  const needsSetup = hasAccess && !profile;
  const needsPlanner = hasAccess && Boolean(profile) && !planner;
  const needsTour = hasAccess && Boolean(profile) && Boolean(planner) && !tourSeenAt;
  const blocked = !hasAccess || needsSetup || needsPlanner || needsTour;

  useEffect(() => {
    if (!mounted || !readyForAccess) return;

    if (!hasAccess) {
      router.replace("/signup");
      return;
    }
    if (needsSetup) {
      router.replace("/onboarding");
      return;
    }
    if (needsPlanner) {
      router.replace("/onboarding?phase=planner");
      return;
    }
    if (needsTour) {
      router.replace("/welcome");
    }
  }, [mounted, readyForAccess, hasAccess, needsSetup, needsPlanner, needsTour, router]);

  const visible = mounted && readyForAccess && !blocked;

  return (
    <>
      <div hidden={!visible} aria-hidden={!visible} className={visible ? "contents" : undefined}>
        {children}
      </div>
      {visible ? null : <GateOverlay />}
    </>
  );
}
