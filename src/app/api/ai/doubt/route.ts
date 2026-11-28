import { NextResponse } from "next/server";
import { z } from "zod";
import { aiConfigured } from "@/lib/ai";
import { solveDoubt } from "@/lib/doubt";
import { noStore, readJson, RequestError } from "@/lib/http";
import { rateLimit, rateLimitHeaders, requestIdentity } from "@/lib/rate-limit";

const bodySchema = z.object({
  question: z.string().max(2000).optional().default(""),
  subject: z.string().max(30).optional().default("General"),
  image: z
    .string()
    .max(2_400_000)
    .regex(/^data:image\/(png|jpe?g|webp);base64,[a-z0-9+/=\s]+$/i, "Image must be a PNG, JPG or WebP data URL.")
    .optional(),
});

export async function POST(request: Request) {
  const limit = await rateLimit({
    bucket: "ai-doubt",
    id: requestIdentity(request),
    limit: 12,
    windowMs: 60_000,
  });
  if (!limit.ok) {
    return NextResponse.json(
      { error: "Thoda ruk, bhai. Ek minute mein 12 doubts tak. Try again shortly." },
      { status: 429, headers: noStore(rateLimitHeaders(limit)) },
    );
  }

  try {
    const body = bodySchema.parse(await readJson<unknown>(request, 3_000_000));
    const question = body.question.trim();
    if (!question && !body.image) throw new RequestError("Likh kar ya photo bhej kar doubt bhej.");
    if (!aiConfigured) {
      return NextResponse.json(
        { error: "Doubt Solver abhi configure nahi hai. OPENROUTER_API_KEY add karo." },
        { status: 503, headers: noStore() },
      );
    }

    const solution = await solveDoubt({ question, subject: body.subject, image: body.image });
    return NextResponse.json({ solution, source: "ai" }, { headers: noStore() });
  } catch (error) {
    if (error instanceof RequestError) {
      return NextResponse.json({ error: error.message }, { status: error.status, headers: noStore() });
    }
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.issues[0]?.message ?? "Doubt validate nahi hua." },
        { status: 400, headers: noStore() },
      );
    }
    const message = error instanceof Error ? error.message : "Doubt Solver failed.";
    const friendly = message.includes("402")
      ? "AI credits khatam ho rahe hain. Thodi der baad try karo."
      : message.includes("429")
        ? "AI thoda busy hai. Ek minute baad try karo."
        : "Doubt solve nahi hua. Question chhota karke ya clear photo bhej kar try karo.";
    return NextResponse.json({ error: friendly }, { status: 502, headers: noStore() });
  }
}
