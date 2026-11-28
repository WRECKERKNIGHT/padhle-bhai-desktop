import { NextResponse } from "next/server";
import { noStore, readJson, RequestError } from "@/lib/http";
import { publishedQuestions } from "@/lib/question-bank";
import { rateLimit, rateLimitHeaders, requestIdentity } from "@/lib/rate-limit";
import type { BattleQuestion, Question } from "@/lib/types";

const subjects = ["Physics", "Chemistry", "Mathematics", "Biology", "General"];

function toBattleQuestion(question: Question): BattleQuestion {
  return {
    id: question.id,
    subject: question.subject,
    topic: question.topic,
    difficulty: question.difficulty,
    prompt: question.prompt,
    options: question.options,
    xp: question.xp,
  };
}

function shuffle<T>(items: T[]) {
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(Math.random() * (index + 1));
    [copy[index], copy[swap]] = [copy[swap], copy[index]];
  }
  return copy;
}

async function limited(request: Request, bucket: string, limit = 60) {
  return rateLimit({ bucket, id: requestIdentity(request), limit, windowMs: 60_000 });
}

export async function GET(request: Request) {
  const gate = await limited(request, "battle-questions");
  if (!gate.ok) {
    return NextResponse.json(
      { error: "Too many battle requests. Try again shortly." },
      { status: 429, headers: noStore(rateLimitHeaders(gate)) },
    );
  }

  const { searchParams } = new URL(request.url);
  const subject = searchParams.get("subject") ?? "Physics";
  const topic = searchParams.get("topic")?.trim() ?? "";
  const limit = Math.min(15, Math.max(3, Number(searchParams.get("limit") ?? 7)));

  const subjectPool = subjects.includes(subject)
    ? publishedQuestions.filter((question) => question.subject === subject)
    : publishedQuestions;
  const topicPool = topic
    ? subjectPool.filter((question) => question.topic.toLowerCase() === topic.toLowerCase())
    : [];
  const pool = topic ? topicPool : subjectPool;
  const source = topic ? pool : pool.length >= limit ? pool : publishedQuestions;
  const questions = shuffle(source).slice(0, limit).map(toBattleQuestion);

  return NextResponse.json({ subject, topic: topic || null, questions }, { headers: noStore() });
}

export async function POST(request: Request) {
  const gate = await limited(request, "battle-questions-post");
  if (!gate.ok) {
    return NextResponse.json(
      { error: "Too many battle requests. Try again shortly." },
      { status: 429, headers: noStore(rateLimitHeaders(gate)) },
    );
  }

  let body: { ids?: string[] };
  try {
    body = await readJson<{ ids?: string[] }>(request, 4096);
  } catch (error) {
    const status = error instanceof RequestError ? error.status : 400;
    return NextResponse.json({ error: "Invalid JSON" }, { status, headers: noStore() });
  }

  const ids = (body.ids ?? []).filter((id) => typeof id === "string").slice(0, 15);
  if (!ids.length) return NextResponse.json({ error: "No ids" }, { status: 400, headers: noStore() });

  const byId = new Map(publishedQuestions.map((question) => [question.id, question]));
  const questions = ids
    .map((id) => byId.get(id))
    .filter((question): question is Question => Boolean(question))
    .map(toBattleQuestion);

  return NextResponse.json({ questions }, { headers: noStore() });
}
