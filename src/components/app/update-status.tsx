"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight, Check, Loader2, RefreshCw } from "lucide-react";
import { APP_VERSION, isNewerVersion } from "@/lib/version";
import { nativePlatform } from "@/lib/native/platform";
import { useMounted } from "@/lib/use-mounted";
import { cn } from "@/lib/utils";

type ReleaseInfo = {
  current: string;
  latest: string;
  title: string;
  publishedAt: string | null;
  releaseUrl: string | null;
  notes: string | null;
  source: "github" | "fallback";
};

export function UpdateStatus() {
  const mounted = useMounted();
  const [release, setRelease] = useState<ReleaseInfo | null>(null);
  const [busy, setBusy] = useState(true);

  useEffect(() => {
    let alive = true;
    fetch("/api/version", { cache: "no-store" })
      .then((response) => (response.ok ? response.json() : null))
      .then((data: ReleaseInfo | null) => {
        if (alive && data) setRelease(data);
      })
      .catch(() => undefined)
      .finally(() => {
        if (alive) setBusy(false);
      });
    return () => {
      alive = false;
    };
  }, []);

  const latest = release?.latest ?? APP_VERSION;
  const updateAvailable = isNewerVersion(latest, APP_VERSION);
  const platform = mounted ? nativePlatform() : "web";
  const published = release?.publishedAt
    ? new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric" }).format(
        new Date(release.publishedAt),
      )
    : null;

  return (
    <section id="app-version" className="mt-6 ink-card p-5 sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-lime/10 text-lime">
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
          </span>
          <div>
            <h2 className="text-sm font-semibold">App version</h2>
            <p className="mt-1 text-xs leading-relaxed text-paper/45">
              You are on <span className="font-mono text-paper/75">v{APP_VERSION}</span> · {platform} build.
              {release ? ` Latest public release: v${latest}.` : " Checking the latest public release."}
            </p>
            {published ? <p className="mt-1 text-[10px] text-paper/25">Published {published}</p> : null}
          </div>
        </div>
        <span
          className={cn(
            "inline-flex w-fit items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-semibold",
            updateAvailable
              ? "border-tangerine/30 bg-tangerine/10 text-tangerine"
              : "border-lime/25 bg-lime/10 text-lime",
          )}
        >
          {updateAvailable ? <ArrowUpRight className="h-3 w-3" /> : <Check className="h-3 w-3" />}
          {updateAvailable ? "Update available" : "Up to date"}
        </span>
      </div>

      {updateAvailable && release?.releaseUrl ? (
        <a
          href={release.releaseUrl}
          target="_blank"
          rel="noreferrer"
          className="mt-4 inline-flex min-h-10 items-center gap-2 rounded-full border border-lime px-4 text-[11px] font-semibold text-lime transition hover:bg-lime hover:text-ink"
        >
          Open release <ArrowUpRight className="h-3.5 w-3.5" />
        </a>
      ) : null}

      {release?.source === "fallback" && !busy ? (
        <p className="mt-3 text-[10px] leading-relaxed text-paper/30">
          Release check is offline. The version shown is the build running on this device.
        </p>
      ) : null}
    </section>
  );
}
