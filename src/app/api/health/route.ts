import { NextResponse } from "next/server";
import { noStore } from "@/lib/http";

export async function GET() {
  return NextResponse.json(
    {
      ok: true,
      service: "padhle-bhai",
      time: new Date().toISOString(),
      checks: {
        ai: Boolean(process.env.OPENROUTER_API_KEY),
        youtube: Boolean(process.env.YOUTUBE_API_KEY),
        cloud: Boolean(
          process.env.NEXT_PUBLIC_ENABLE_CLOUD_SYNC === "1" &&
            process.env.NEXT_PUBLIC_SUPABASE_URL &&
            process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
        ),
        distributedRateLimit: Boolean(
          process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN,
        ),
      },
    },
    { headers: noStore() },
  );
}
