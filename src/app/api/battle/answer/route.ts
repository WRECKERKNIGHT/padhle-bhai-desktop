import { NextResponse } from "next/server";
import { z } from "zod";
import { noStore, readJson } from "@/lib/http";
import { publishedQuestions } from "@/lib/question-bank";
import { rateLimit, rateLimitHeaders, requestIdentity } from "@/lib/rate-limit";

const bodySchema = z.object({
  code: z.string().min(4).max(12),
  id: z.string().min(1).max(40),
  option: z.number().int().min(0).max(10),
});

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const cloudReady = Boolean(
  process.env.NEXT_PUBLIC_ENABLE_CLOUD_SYNC === "1" && supabaseUrl && supabaseKey,
);

type RoomRow = {
  host_id: string | null;
  guest_id: string | null;
  question_ids: string[];
};

export async function POST(request: Request) {
  const gate = await rateLimit({
    bucket: "battle-answer",
    id: requestIdentity(request),
    limit: 60,
    windowMs: 60_000,
  });
  if (!gate.ok) {
    return NextResponse.json(
      { error: "Too many answers. Slow down." },
      { status: 429, headers: noStore(rateLimitHeaders(gate)) },
    );
  }

  if (!cloudReady || !supabaseUrl || !supabaseKey) {
    return NextResponse.json({ error: "1v1 is not configured." }, { status: 503, headers: noStore() });
  }

  const token = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "").trim();
  if (!token) {
    return NextResponse.json({ error: "Sign in to answer." }, { status: 401, headers: noStore() });
  }

  try {
    const body = bodySchema.parse(await readJson<unknown>(request, 1024));
    const userResponse = await fetch(`${supabaseUrl}/auth/v1/user`, {
      headers: { apikey: supabaseKey, Authorization: `Bearer ${token}` },
      cache: "no-store",
    });
    if (!userResponse.ok) {
      return NextResponse.json({ error: "Session expired. Sign in again." }, { status: 401, headers: noStore() });
    }
    const user = (await userResponse.json()) as { id?: string };
    if (!user.id) {
      return NextResponse.json({ error: "Sign in required." }, { status: 401, headers: noStore() });
    }

    const code = body.code.toUpperCase();
    const roomResponse = await fetch(
      `${supabaseUrl}/rest/v1/battle_rooms?code=eq.${encodeURIComponent(code)}&select=host_id,guest_id,question_ids`,
      {
        headers: { apikey: supabaseKey, Authorization: `Bearer ${token}` },
        cache: "no-store",
      },
    );
    if (!roomResponse.ok) {
      return NextResponse.json({ error: "Could not verify this room." }, { status: 403, headers: noStore() });
    }
    const rooms = (await roomResponse.json()) as RoomRow[];
    const room = rooms[0];
    if (!room) {
      return NextResponse.json({ error: "Room not found." }, { status: 404, headers: noStore() });
    }
    if (room.host_id !== user.id && room.guest_id !== user.id) {
      return NextResponse.json({ error: "You are not in this room." }, { status: 403, headers: noStore() });
    }

    const ids = Array.isArray(room.question_ids) ? room.question_ids : [];
    if (!ids.includes(body.id)) {
      return NextResponse.json({ error: "Question is not part of this room." }, { status: 403, headers: noStore() });
    }

    const question = publishedQuestions.find((item) => item.id === body.id);
    if (!question) {
      return NextResponse.json({ error: "Question not found." }, { status: 404, headers: noStore() });
    }

    return NextResponse.json(
      {
        correct: body.option === question.answer,
        answer: question.answer,
        explanation: question.explanation,
      },
      { headers: noStore() },
    );
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "Invalid answer." }, { status: 400, headers: noStore() });
    }
    return NextResponse.json({ error: "Could not check answer." }, { status: 400, headers: noStore() });
  }
}
