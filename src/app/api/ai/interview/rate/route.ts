import { NextResponse } from "next/server";
import { z } from "zod";
import { aiChat, aiConfigured, parseJsonObject } from "@/lib/ai";
import { noStore, readJson, RequestError } from "@/lib/http";
import { interviewPrompt, localRateInterview, normalizeInterviewRating, type InterviewRating } from "@/lib/interview";
import { rateLimit, rateLimitHeaders, requestIdentity } from "@/lib/rate-limit";

const bodySchema = z.object({
  question: z.string().min(5).max(1200),
  answer: z.string().min(10).max(4000),
  modelAnswer: z.string().max(3000).optional().default(""),
  keyPoints: z.array(z.string().max(120)).max(12).optional().default([]),
  hints: z.array(z.string().max(240)).max(8).optional().default([]),
  mistakes: z.array(z.string().max(240)).max(8).optional().default([]),
  company: z.string().max(80).optional().default("All companies"),
  followUp: z.string().max(500).optional().default(""),
});

export async function POST(request: Request) {
  const limit = await rateLimit({
    bucket: "ai-interview-rate",
    id: requestIdentity(request),
    limit: 15,
    windowMs: 60_000,
  });
  if (!limit.ok) {
    return NextResponse.json(
      { error: "Thoda ruk, bhai. Ek minute mein 15 answers tak rate hote hain." },
      { status: 429, headers: noStore(rateLimitHeaders(limit)) },
    );
  }

  try {
    const body = bodySchema.parse(await readJson<unknown>(request, 60_000));
    const input = {
      question: body.question.trim(),
      answer: body.answer.trim(),
      modelAnswer: body.modelAnswer,
      keyPoints: body.keyPoints,
      hints: body.hints,
      mistakes: body.mistakes,
      company: body.company,
      followUp: body.followUp,
    };
    const fallback = localRateInterview(input);

    if (!aiConfigured) {
      return NextResponse.json({ rating: fallback, source: "local" }, { headers: noStore(rateLimitHeaders(limit)) });
    }

    const { system, user } = interviewPrompt(input);
    const raw = await aiChat([{ role: "system", content: system }, { role: "user", content: user }], 0.35, 1800);
    const parsed = parseJsonObject<unknown>(raw);
    const rating: InterviewRating = normalizeInterviewRating(parsed, fallback);
    return NextResponse.json({ rating, source: "ai" }, { headers: noStore(rateLimitHeaders(limit)) });
  } catch (error) {
    if (error instanceof RequestError) {
      return NextResponse.json({ error: error.message }, { status: error.status, headers: noStore() });
    }
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.issues[0]?.message ?? "Interview answer validate nahi hua." },
        { status: 400, headers: noStore() },
      );
    }
    return NextResponse.json(
      { error: "PET ne answer rate nahi kar paaya. Thodi der baad try kar." },
      { status: 502, headers: noStore() },
    );
  }
}
