import { NextResponse } from "next/server";
import { z } from "zod";
import { aiChat, aiConfigured, parseJsonObject } from "@/lib/ai";
import { noStore, readJson, RequestError } from "@/lib/http";
import { enforceInstruction, fixPlan, instructionBrief, preserveCompletedBlocks } from "@/lib/planner";
import { rateLimit, rateLimitHeaders, requestIdentity } from "@/lib/rate-limit";
import type { Planner, Profile, SyllabusStatus } from "@/lib/types";

const blockSchema = z.object({
  id: z.string(),
  title: z.string(),
  kind: z.enum(["learn", "revise", "practice", "mock", "lecture", "notes", "focus", "rest", "battle"]),
  minutes: z.number().nonnegative(),
  subject: z.string().optional(),
  chapter: z.string().optional(),
  href: z.string().optional(),
  done: z.boolean(),
});

const roadmapStepSchema = z.object({
  id: z.string(),
  subject: z.string(),
  chapter: z.string(),
  order: z.number(),
  stage: z.enum(["learn", "lecture", "practice", "pyq", "revision", "mock"]),
  minutes: z.number(),
  reason: z.string(),
  status: z.enum(["not_started", "learning", "revised", "confident"]),
});

const plannerSchema = z.object({
  exam: z.string(),
  startDate: z.string(),
  targetDate: z.string(),
  minutesPerDay: z.number(),
  daysPerWeek: z.number(),
  weakSubjects: z.array(z.string()),
  strongSubjects: z.array(z.string()),
  studyWindow: z.string(),
  lectureHeavy: z.boolean(),
  mockDay: z.number(),
  days: z.array(z.object({ id: z.string(), label: z.string(), blocks: z.array(blockSchema).max(10) })).length(7),
  level: z.string().optional(),
  targetPercentile: z.string().optional(),
  daysLeft: z.number().nullable().optional(),
  pace: z.enum(["foundation", "build", "sprint", "revision", "mock", "crash"]).optional(),
  intent: z.string().optional(),
  roadmap: z.array(roadmapStepSchema).optional(),
  source: z.enum(["generated", "ai", "manual"]),
  updatedAt: z.string(),
});

const profileSchema = z
  .object({
    exam: z.string(),
    attemptYear: z.string().optional(),
    targetPercentile: z.string().optional(),
    level: z.string().optional(),
    cbseStream: z.enum(["PCM", "PCB", "PCMB"]).optional(),
  })
  .passthrough();

const bodySchema = z.object({
  planner: plannerSchema,
  instruction: z.string().trim().min(1).max(500),
  profile: profileSchema.optional(),
  syllabus: z.record(z.string(), z.string()).optional(),
});

export async function POST(request: Request) {
  const limit = await rateLimit({
    bucket: "ai-plan",
    id: requestIdentity(request),
    limit: 20,
    windowMs: 60_000,
  });
  if (!limit.ok) {
    return NextResponse.json(
      { error: "Plan requests are going too fast. Try again in a minute." },
      { status: 429, headers: noStore(rateLimitHeaders(limit)) },
    );
  }

  try {
    const body = bodySchema.parse(await readJson<unknown>(request, 160_000));
    const fallback = fixPlan(
      body.planner as Planner,
      body.instruction,
      body.profile as Profile | undefined,
      body.syllabus as Record<string, SyllabusStatus> | undefined,
    );
    if (!aiConfigured) return NextResponse.json({ planner: fallback, source: "heuristic" }, { headers: noStore() });

    const prompt = [
      "Here is the student's current 7-day study plan as JSON:",
      JSON.stringify(body.planner),
      "",
      `Student instruction: ${body.instruction}`,
      `Hard constraints: ${instructionBrief(
        body.instruction,
        body.profile?.level ?? body.planner.level ?? "Some chapters done",
      )}`,
      `Starting level: ${body.profile?.level ?? body.planner.level ?? "not set"}`,
      `Exam: ${body.planner.exam} · days left: ${body.planner.daysLeft ?? "not set"} · pace: ${body.planner.pace ?? "not set"}`,
      `Chapter sequence: ${JSON.stringify(body.planner.roadmap ?? [])}`,
      "",
      "Edit the plan to follow the instruction. Rules:",
      "- Follow the hard constraints exactly. If the old plan conflicts with them, the hard constraints win.",
      "- Keep exactly 7 days and every required JSON field, including roadmap, pace, level and daysLeft.",
      "- Just starting means lectures plus PYQs. Revision mode means revise plus PYQ. Mock-test mode means timed papers plus fixes.",
      "- Keep total daily minutes close to minutesPerDay unless the instruction changes it.",
      "- Use plan kinds: learn, revise, practice, mock, lecture, notes, focus, rest, battle.",
      "- Keep titles short, Hinglish-flavoured but clear.",
      "- Do not add ranks, leagues, leaderboards or shame-based language.",
      "- Return ONLY the JSON object. No markdown.",
    ].join("\n");

    const raw = await aiChat(
      [
        { role: "system", content: "You are a study planner. Return valid JSON only." },
        { role: "user", content: prompt },
      ],
      0.35,
      4000,
    );
    const parsed = plannerSchema.safeParse(parseJsonObject<unknown>(raw));
    if (!parsed.success) {
      return NextResponse.json({ planner: fallback, source: "heuristic" }, { headers: noStore() });
    }
    const candidate = {
      ...fallback,
      ...parsed.data,
      source: "ai",
      updatedAt: new Date().toISOString(),
    } as Planner;
    const safe = enforceInstruction(
      preserveCompletedBlocks(candidate, body.planner as Planner),
      fallback,
      body.instruction,
      body.profile as Profile | undefined,
    );
    if (safe === fallback) {
      return NextResponse.json(
        {
          planner: fallback,
          source: "heuristic",
          warning: "The AI plan broke a hard instruction, so the strict local plan was kept.",
        },
        { headers: noStore() },
      );
    }
    return NextResponse.json({ planner: safe, source: "ai" }, { headers: noStore() });
  } catch (error) {
    if (error instanceof RequestError) {
      return NextResponse.json({ error: error.message }, { status: error.status, headers: noStore() });
    }
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.issues[0]?.message ?? "Invalid planner request." },
        { status: 400, headers: noStore() },
      );
    }
    return NextResponse.json(
      { error: "Plan rewrite failed. Try again." },
      { status: 502, headers: noStore() },
    );
  }
}
