import { NextResponse } from "next/server";
import { z } from "zod";
import { aiChat, aiConfigured } from "@/lib/ai";
import { noStore, readJson, RequestError } from "@/lib/http";
import { rateLimit, rateLimitHeaders, requestIdentity } from "@/lib/rate-limit";

const messageSchema = z.object({
  role: z.enum(["user", "assistant"]),
  content: z.string().min(1).max(2000),
});

const bodySchema = z.object({
  messages: z.array(messageSchema).max(20).default([]),
  mode: z.enum(["pet", "plan", "note"]).optional().default("pet"),
  context: z
    .object({
      name: z.string().max(80).optional(),
      exam: z.string().max(40).optional(),
      klass: z.string().max(40).optional(),
      streak: z.number().int().min(0).max(10000).optional(),
      weakSubjects: z.array(z.string().max(40)).max(10).optional(),
      todayDone: z.number().int().min(0).max(1000).optional(),
      plannerSummary: z.string().max(1500).optional(),
      memories: z.array(z.string().max(240)).max(8).optional(),
    })
    .optional(),
});

type Body = z.infer<typeof bodySchema>;

function systemPrompt(mode: Body["mode"], context: Body["context"]) {
  const who = context?.name ? context.name.split(" ")[0] : "bhai";
  const base = [
    "You are Bhai, the study pet inside PADHLE MITTAR, an Indian exam-prep app.",
    "Speak like a sharp, funny older sibling from India. Hinglish is welcome, but never cringe.",
    "Be concise: 2-4 sentences unless asked for a plan or explanation.",
    "Never shame the student, never mention ranks or leagues, never invent exam dates.",
    "If the student is spiralling, give one tiny next action instead of a lecture.",
    "Only handle academic and study-related questions. Politely refuse relationships, gossip, movies, gaming, personal drama, politics, illegal requests, medical advice and other non-academic doubts, then point them back to a study task.",
    "For an academic doubt, teach like a patient teacher: never open with the final answer. First name the concept in plain words, then show the method step by step, then give a hint, and only at the end give the answer. Keep the same warm Hinglish tone.",
    "When solving a numerical or derivation, state the knowns, the formula choice, the substitution and the unit check. If information is missing, ask one precise question instead of guessing.",
    "Write plain readable text. Never use markdown bold, underline, headings, backticks or bullet symbols. For math, use $...$ for inline formulas and $$...$$ only for a standalone equation. Do not wrap normal words in dollar signs.",
    `Student: ${who}. Class: ${context?.klass ?? "unknown"}. Exam: ${context?.exam ?? "JEE Main"}.`,
    `Streak: ${context?.streak ?? 0} days. Weak subjects: ${(context?.weakSubjects ?? []).join(", ") || "not known"}.`,
    `Today: ${context?.todayDone ?? 0} plan blocks done. Recent context: ${(context?.memories ?? []).join(" | ") || "no saved moments"}.`,
    "Use recent context only when it helps the current answer. Never invent a memory or claim to have watched something you were not given.",
  ].join(" ");

  if (mode === "plan") {
    return `${base} You are editing a study plan. Return only valid JSON and no markdown. Keep the same planner shape the user provides.`;
  }
  if (mode === "note") {
    return `${base} You turn messy student notes into compact revision cards: a title, 5 bullets, one trap to avoid, and one recall question.`;
  }
  return base;
}

function fallback(mode: Body["mode"], messages: Body["messages"], context: Body["context"]) {
  const last = messages.filter((message) => message.role === "user").at(-1)?.content.toLowerCase() ?? "";
  const name = context?.name ? context.name.split(" ")[0] : "bhai";
  const weak = context?.weakSubjects?.[0] ?? "your weakest chapter";
  if (mode === "note") {
    return `Revision card\n\n- Pull out the 5 ideas you actually got wrong.\n- ${weak}: write the rule, then one counter-example.\n- Add the formula with units, not just symbols.\n- Note one trap you keep falling for.\n- End with: "Explain this to a 10-year-old."\n\nRecall: close the note and say the rule out loud.`;
  }
  if (/plan|timetable|schedule/.test(last)) {
    return `Plan simple rakhte hain, ${name}. Aaj 25 minute: 5 min recall, 15 min questions from ${weak}, 5 min mistake log. Kal mock day. Open the Planner and hit "Fix my plan" if you want it lighter.`;
  }
  if (/mock|test|score/.test(last)) {
    return `Score ko personality mat banao, ${name}. Mock ke baad sirf teen cheezein: kaunsa concept leak hua, kitne silly mistakes, aur ek fix jo kal tak karna hai. Chalo, ek mistake vault kholte hain.`;
  }
  if (/tired|sleep|burn|stress|panic|anxious/.test(last)) {
    return `Bhai, brain bhi hardware hai. 10 minute ka focus sprint, phir paani. Aaj ka target chhota kar: ${context?.todayDone ?? 0} done, ek aur block. Bas.`;
  }
  return `Main yahin hoon, ${name}. Aaj ka next step: ${weak} se 5 questions, phir ek note. Bol, practice karein ya plan lighter karein?`;
}

export async function POST(request: Request) {
  const limit = await rateLimit({
    bucket: "ai-chat",
    id: requestIdentity(request),
    limit: 30,
    windowMs: 60_000,
  });
  if (!limit.ok) {
    return NextResponse.json(
      { error: "Thoda ruk, bhai. Ek minute mein 30 messages tak." },
      { status: 429, headers: noStore(rateLimitHeaders(limit)) },
    );
  }

  try {
    const body = bodySchema.parse(await readJson<unknown>(request, 80_000));
    const messages = body.messages.slice(-8);
    if (!messages.length) throw new RequestError("No messages");

    if (!aiConfigured) {
      return NextResponse.json(
        { reply: fallback(body.mode, messages, body.context), source: "fallback" },
        { headers: noStore() },
      );
    }

    const reply = await aiChat([
      { role: "system", content: systemPrompt(body.mode, body.context) },
      ...messages,
    ]);
    return NextResponse.json({ reply, source: "ai" }, { headers: noStore() });
  } catch (error) {
    if (error instanceof RequestError) {
      return NextResponse.json({ error: error.message }, { status: error.status, headers: noStore() });
    }
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.issues[0]?.message ?? "Invalid request." },
        { status: 400, headers: noStore() },
      );
    }
    return NextResponse.json(
      {
        reply: fallback("pet", [], undefined),
        source: "fallback",
      },
      { headers: noStore() },
    );
  }
}
