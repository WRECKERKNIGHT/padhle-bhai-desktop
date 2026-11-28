import { NextResponse } from "next/server";
import { noStore } from "@/lib/http";

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (secret && request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401, headers: noStore() });
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) {
    return NextResponse.json(
      { ok: false, skipped: "Supabase is not configured." },
      { status: 503, headers: noStore() },
    );
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);
  const startedAt = Date.now();

  try {
    const response = await fetch(`${url}/rest/v1/questions?select=id&limit=1`, {
      headers: {
        apikey: key,
        Authorization: `Bearer ${key}`,
      },
      cache: "no-store",
      signal: controller.signal,
    });
    await response.text();

    return NextResponse.json(
      {
        ok: response.ok,
        service: "padhle-bhai",
        supabaseStatus: response.status,
        latencyMs: Date.now() - startedAt,
        at: new Date().toISOString(),
      },
      { status: response.ok ? 200 : 502, headers: noStore() },
    );
  } catch {
    return NextResponse.json(
      {
        ok: false,
        service: "padhle-bhai",
        error: "Supabase keepalive request failed.",
        latencyMs: Date.now() - startedAt,
        at: new Date().toISOString(),
      },
      { status: 502, headers: noStore() },
    );
  } finally {
    clearTimeout(timeout);
  }
}
