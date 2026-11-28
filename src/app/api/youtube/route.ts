import { NextResponse } from "next/server";
import { noStore } from "@/lib/http";
import { rateLimit, rateLimitHeaders, requestIdentity } from "@/lib/rate-limit";

type LectureResult = {
  videoId: string | null;
  title: string;
  channel: string;
  description: string;
  thumbnail: string | null;
  url: string;
  publishedAt: string | null;
};

const curated = (query: string, subject: string): LectureResult[] => {
  const q = encodeURIComponent(query || `${subject} one shot revision`);
  return [
    {
      videoId: null,
      title: `${query || subject}: full chapter search`,
      channel: "YouTube search",
      description: "Live YouTube search. Add YOUTUBE_API_KEY to embed results directly.",
      thumbnail: null,
      url: `https://www.youtube.com/results?search_query=${q}+class+11+12`,
      publishedAt: null,
    },
    {
      videoId: null,
      title: `${query || subject}: one-shot revision`,
      channel: "YouTube search",
      description: "One-shot revision playlists from public educational channels.",
      thumbnail: null,
      url: `https://www.youtube.com/results?search_query=${q}+one+shot`,
      publishedAt: null,
    },
    {
      videoId: null,
      title: `${query || subject}: numericals and PYQs`,
      channel: "YouTube search",
      description: "Practice-heavy search for numericals and previous-year patterns.",
      thumbnail: null,
      url: `https://www.youtube.com/results?search_query=${q}+numericals+pyq`,
      publishedAt: null,
    },
    {
      videoId: null,
      title: `${query || subject}: short revision`,
      channel: "YouTube search",
      description: "Short-form revision when you only have ten minutes.",
      thumbnail: null,
      url: `https://www.youtube.com/results?search_query=${q}+revision+short`,
      publishedAt: null,
    },
  ];
};

export async function GET(request: Request) {
  const limit = await rateLimit({
    bucket: "youtube-search",
    id: requestIdentity(request),
    limit: 30,
    windowMs: 60_000,
  });
  if (!limit.ok) {
    return NextResponse.json(
      { error: "Lecture searches are going too fast. Try again in a minute." },
      { status: 429, headers: noStore(rateLimitHeaders(limit)) },
    );
  }

  const url = new URL(request.url);
  const query = (url.searchParams.get("q") ?? "").replace(/[\u0000-\u001f<>]/g, "").trim().slice(0, 80);
  const subject = (url.searchParams.get("subject") ?? "Physics").replace(/[^\w\s-]/g, "").slice(0, 30) || "Physics";
  const key = process.env.YOUTUBE_API_KEY;
  const search = `${query || subject} class 11 12 concept revision`;

  if (!key) {
    return NextResponse.json(
      { configured: false, query: search, results: curated(query, subject) },
      { headers: noStore() },
    );
  }

  try {
    const endpoint = new URL("https://www.googleapis.com/youtube/v3/search");
    endpoint.searchParams.set("part", "snippet");
    endpoint.searchParams.set("type", "video");
    endpoint.searchParams.set("maxResults", "12");
    endpoint.searchParams.set("safeSearch", "strict");
    endpoint.searchParams.set("videoEmbeddable", "true");
    endpoint.searchParams.set("q", search);
    endpoint.searchParams.set("key", key);

    const response = await fetch(endpoint, { next: { revalidate: 1800 } });
    if (!response.ok) throw new Error(`YouTube ${response.status}`);
    const payload = (await response.json()) as {
      items?: {
        id?: { videoId?: string };
        snippet?: {
          title?: string;
          channelTitle?: string;
          description?: string;
          publishedAt?: string;
          thumbnails?: { medium?: { url?: string } };
        };
      }[];
    };

    const results: LectureResult[] = (payload.items ?? [])
      .filter((item) => item.id?.videoId)
      .map((item) => ({
        videoId: item.id?.videoId ?? null,
        title: item.snippet?.title ?? "Untitled lecture",
        channel: item.snippet?.channelTitle ?? "YouTube",
        description: item.snippet?.description ?? "",
        thumbnail: item.snippet?.thumbnails?.medium?.url ?? null,
        url: `https://www.youtube.com/watch?v=${item.id?.videoId}`,
        publishedAt: item.snippet?.publishedAt ?? null,
      }));

    return NextResponse.json({ configured: true, query: search, results }, { headers: noStore() });
  } catch {
    return NextResponse.json(
      { configured: false, query: search, results: curated(query, subject) },
      { headers: noStore() },
    );
  }
}
