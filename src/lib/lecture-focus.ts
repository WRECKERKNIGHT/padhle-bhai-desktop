import { publishedQuestions } from "./question-bank";
import type { Question } from "./types";

const stopwords = new Set([
  "a",
  "an",
  "and",
  "the",
  "of",
  "for",
  "in",
  "on",
  "with",
  "to",
  "from",
  "by",
  "part",
  "one",
  "shot",
  "full",
  "chapter",
  "class",
  "lecture",
  "video",
  "complete",
  "revision",
  "basic",
  "basics",
  "concept",
  "concepts",
  "explained",
  "hindi",
  "english",
]);

function tokenize(text: string) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((token) => token.length > 2 && !stopwords.has(token));
}

function scoreQuestion(question: Question, lectureTokens: Set<string>, subject: string) {
  const topicTokens = tokenize(question.topic);
  let score = 0;
  for (const token of topicTokens) {
    if (lectureTokens.has(token)) score += 6;
  }
  const promptTokens = tokenize(question.prompt);
  for (const token of promptTokens) {
    if (lectureTokens.has(token)) score += 1;
  }
  if (question.subject === subject) score += 3;
  if (question.difficulty === "medium") score += 0.5;
  if (question.source === "pyq-style" || question.pyqYear) score += 0.25;
  return score;
}

export type LectureBreakInput = {
  subject: string;
  title: string;
  chapter?: string;
};

export function lectureBreakQuestions(input: LectureBreakInput, count = 3): Question[] {
  const lectureTokens = new Set(tokenize(`${input.title} ${input.chapter ?? ""}`));
  const scored = publishedQuestions
    .map((question) => ({ question, score: scoreQuestion(question, lectureTokens, input.subject) }))
    .sort((left, right) => right.score - left.score || left.question.id.localeCompare(right.question.id));

  const picked: Question[] = [];
  const seen = new Set<string>();
  for (const entry of scored) {
    if (picked.length >= count) break;
    if (entry.question.subject !== input.subject) continue;
    if (seen.has(entry.question.id)) continue;
    seen.add(entry.question.id);
    picked.push(entry.question);
  }

  for (const entry of scored) {
    if (picked.length >= count) break;
    if (seen.has(entry.question.id)) continue;
    seen.add(entry.question.id);
    picked.push(entry.question);
  }

  return picked;
}

export const lectureFocusDefaults = {
  focusMinutes: 45,
  breakMinutes: 15,
  breakQuestionCount: 3,
  maxDistractions: 3,
  cooldownSeconds: 60,
};
