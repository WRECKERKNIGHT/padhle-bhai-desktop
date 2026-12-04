import { NextResponse } from "next/server";
import { APP_VERSION, RELEASE_REPO } from "@/lib/version";

type GitHubRelease = {
  tag_name?: string;
  name?: string;
  html_url?: string;
  published_at?: string;
  body?: string;
};

const cacheHeaders = {
  "Cache-Control": "public, s-maxage=300, stale-while-revalidate=3600",
};

function normalizeVersion(value: string | null | undefined, fallback: string) {
  const match = value?.match(/v?(\d+(?:\.\d+){0,3})/i);
  return match?.[1] ?? fallback;
}

export async function GET() {
  const fallback = {
    current: APP_VERSION,
    latest: APP_VERSION,
    title: "PADHLE MITTAR",
    publishedAt: null,
    releaseUrl: null,
    notes: null,
    source: "fallback" as const,
  };

  try {
    const response = await fetch(`https://api.github.com/repos/${RELEASE_REPO}/releases/latest`, {
      headers: {
        Accept: "application/vnd.github+json",
        "User-Agent": "padhle-bhai-version-check",
      },
      next: { revalidate: 3600 },
    });

    if (!response.ok) {
      return NextResponse.json(fallback, { headers: cacheHeaders });
    }

    const release = (await response.json()) as GitHubRelease;
    return NextResponse.json(
      {
        current: APP_VERSION,
        latest: normalizeVersion(release.tag_name, APP_VERSION),
        title: release.name?.trim() || release.tag_name || "Latest release",
        publishedAt: release.published_at ?? null,
        releaseUrl: release.html_url ?? null,
        notes: release.body?.trim() || null,
        source: "github" as const,
      },
      { headers: cacheHeaders },
    );
  } catch {
    return NextResponse.json(fallback, { headers: cacheHeaders });
  }
}
