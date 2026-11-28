"use client";

import Link from "next/link";
import { Cloud, CloudOff, Loader2 } from "lucide-react";
import { useCloudSync } from "@/components/auth/cloud-sync-provider";
import { useSession } from "@/components/auth/session-provider";
import { cloudConfigured } from "@/lib/supabase";

export function CloudSyncStatus() {
  const { session } = useSession();
  const { status, message } = useCloudSync();

  if (!cloudConfigured) return null;

  if (!session) {
    return (
      <Link
        href="/login"
        className="hidden h-8 items-center gap-1.5 rounded-full border border-line px-3 text-xs font-medium text-paper/55 transition hover:border-lime hover:text-lime sm:flex"
      >
        <CloudOff className="h-3.5 w-3.5" />
        Sync
      </Link>
    );
  }

  const label = status === "saving" ? "Saving" : status === "error" ? "Retry" : status === "saved" ? "Saved" : "Syncing";
  const Icon = status === "saving" ? Loader2 : status === "error" ? CloudOff : Cloud;

  return (
    <Link
      href="/app/account"
      title={message ?? "Cloud sync status"}
      className="hidden h-8 items-center gap-1.5 rounded-full border border-line px-3 text-xs font-medium text-paper/55 transition hover:border-lime hover:text-lime sm:flex"
    >
      <Icon className={status === "saving" ? "h-3.5 w-3.5 animate-spin" : "h-3.5 w-3.5"} />
      {label}
    </Link>
  );
}
