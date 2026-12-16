export type InterviewRating = {
  score: number;
  verdict: string;
  strengths: string[];
  gaps: string[];
  correctedAnswer: string;
  followUp: string;
};

export type InterviewRatingInput = {
  question: string;
  answer: string;
  modelAnswer?: string;
  keyPoints?: string[];
  hints?: string[];
  mistakes?: string[];
  company?: string;
  followUp?: string;
};

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

const list = (value: unknown, limit: number, maxLength = 240) =>
  Array.isArray(value)
    ? value
        .filter((item): item is string => typeof item === "string")
        .map((item) => item.trim().slice(0, maxLength))
        .filter(Boolean)
        .slice(0, limit)
    : [];

const text = (value: unknown, fallback = "", maxLength = 3000) =>
  typeof value === "string" && value.trim() ? value.trim().slice(0, maxLength) : fallback;

export function normalizeInterviewRating(raw: unknown, fallback: InterviewRating): InterviewRating {
  if (!raw || typeof raw !== "object") return fallback;
  const value = raw as Record<string, unknown>;
  return {
    score: typeof value.score === "number" && Number.isFinite(value.score) ? clamp(Math.round(value.score), 1, 10) : fallback.score,
    verdict: text(value.verdict, fallback.verdict, 160),
    strengths: list(value.strengths, 4),
    gaps: list(value.gaps, 4),
    correctedAnswer: text(value.correctedAnswer, fallback.correctedAnswer, 2000),
    followUp: text(value.followUp, fallback.followUp, 500),
  };
}

function verdictFor(score: number) {
  if (score >= 8) return "Interview-ready. Say it once more out loud.";
  if (score >= 6) return "Solid base. Tighten the missing points.";
  return "Needs work. Use the frame, then try again.";
}

export function localRateInterview(input: InterviewRatingInput): InterviewRating {
  const answer = input.answer.trim();
  const lower = answer.toLowerCase();
  const words = answer.split(/\s+/).filter(Boolean);
  const keyPoints = input.keyPoints ?? [];
  const matched = keyPoints.filter((point) => lower.includes(point.toLowerCase()));
  const missing = keyPoints.filter((point) => !lower.includes(point.toLowerCase()));
  const sentences = answer.split(/[.!?]+/).map((part) => part.trim()).filter(Boolean);
  const hasStructure = sentences.length >= 2 || /\b(first|then|next|because|so|finally)\b/i.test(answer);
  const safetyTerms = ["safety", "safe", "report", "risk", "pause", "check", "rule", "officer"];
  const safetyHits = safetyTerms.filter((term) => lower.includes(term));
  const wantsSafety = /\b(safety|safe|risk|rule|senior|fire|emergency)\b/i.test(`${input.question} ${lower}`);
  const lengthOk = words.length >= 35 && words.length <= 220;
  const tooShort = words.length < 20;
  const tooLong = words.length > 260;
  const coverage = keyPoints.length ? matched.length / keyPoints.length : clamp(words.length / 80, 0, 1);
  const structure = hasStructure ? 1 : 0.35;
  const clarity = tooShort ? 0.35 : tooLong ? 0.55 : lengthOk ? 1 : 0.7;
  const safety = wantsSafety ? clamp(safetyHits.length / 3, 0, 1) : 0.8;
  const score = clamp(Math.round(1 + 9 * (coverage * 0.42 + structure * 0.22 + clarity * 0.2 + safety * 0.16)), 1, 10);

  const strengths: string[] = [];
  if (matched.length) strengths.push(`You hit ${matched.length} key point${matched.length > 1 ? "s" : ""}: ${matched.slice(0, 2).join(", ")}.`);
  if (hasStructure) strengths.push("Your answer has a clear beginning and follow-through.");
  if (lengthOk) strengths.push("Length is right for a 60-second interview answer.");
  if (wantsSafety && safetyHits.length) strengths.push("You brought safety into the answer.");
  if (!strengths.length) strengths.push("You attempted the question. That is better than freezing.");

  const gaps: string[] = [];
  if (missing.length) gaps.push(`Add this point: ${missing.slice(0, 3).join(" · ")}.`);
  if (tooShort) gaps.push("Give one concrete example or reason. The answer is too short.");
  if (tooLong) gaps.push("Cut it to 3-4 points. Panels stop listening after that.");
  if (!hasStructure) gaps.push("Use: one-line answer, two points, one close.");
  if (wantsSafety && !safetyHits.length) gaps.push("Name the safe action first, then the reporting step.");
  if (!gaps.length) gaps.push("Practise once aloud so the words land smoothly.");

  const correctedAnswer = input.modelAnswer?.trim()
    ? score >= 8
      ? answer
      : input.modelAnswer.trim()
    : [
        "Start with the direct answer in one line.",
        ...keyPoints.slice(0, 3).map((point, index) => `${index + 1}. ${point}`),
        "Close with how you will apply it on board.",
      ].join("\n");

  return {
    score,
    verdict: verdictFor(score),
    strengths: strengths.slice(0, 4),
    gaps: gaps.slice(0, 4),
    correctedAnswer,
    followUp: input.followUp?.trim() || "Give one real example from your own experience.",
  };
}

export function interviewPrompt(input: InterviewRatingInput) {
  const system = [
    "You are Bhai, the study pet inside PADHLE MITTAR, acting as a Merchant Navy sponsorship interview coach.",
    "Rate the student's answer like a calm senior cadet officer, not like an examiner who wants to scare them.",
    "Be honest but kind. Speak in simple Roman-script Hinglish. Short sentences. No markdown, no bullets inside strings, no emojis.",
    "Score from 1 to 10 using: keyword coverage, clear structure, practical safety/team sense, concise language and honesty.",
    "Do not invent company facts, scholarship details or official rules. Use only the context given.",
    "Return ONLY a JSON object with keys: score, verdict, strengths, gaps, correctedAnswer, followUp.",
    "strengths and gaps must be arrays of 2-4 short strings. Every other field must be a string.",
    "correctedAnswer must be a better version of the student's own answer, 60-130 words, not a lecture.",
    "followUp must be one sharp question the panel could ask next.",
  ].join("\n");

  const user = [
    `Company context: ${input.company || "All companies"}.`,
    `Question: ${input.question}`,
    `Student answer: ${input.answer}`,
    input.modelAnswer ? `Reference answer: ${input.modelAnswer}` : "",
    input.keyPoints?.length ? `Key points expected: ${input.keyPoints.join(" | ")}` : "",
    input.hints?.length ? `Coach hints: ${input.hints.join(" | ")}` : "",
    input.mistakes?.length ? `Common traps: ${input.mistakes.join(" | ")}` : "",
    input.followUp ? `Possible follow-up: ${input.followUp}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  return { system, user };
}
