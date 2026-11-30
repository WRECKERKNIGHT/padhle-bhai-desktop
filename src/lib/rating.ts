import type { AnswerLogEntry, Difficulty } from "./types";

export const expectedSeconds: Record<Difficulty, number> = {
  easy: 45,
  medium: 75,
  hard: 110,
};

const baseRating: Record<Difficulty, { correct: number; wrong: number }> = {
  easy: { correct: 8, wrong: 1 },
  medium: { correct: 14, wrong: 2 },
  hard: { correct: 22, wrong: 3 },
};

export type RatingAnswerInput = {
  difficulty: Difficulty;
  correct: boolean;
  durationSec?: number;
  mode: AnswerLogEntry["mode"];
  wasMistake?: boolean;
  questionStreak?: number;
};

function paceBonus(difficulty: Difficulty, durationSec?: number) {
  if (!durationSec || !Number.isFinite(durationSec) || durationSec <= 0) return 0;
  const seconds = Math.min(300, Math.max(2, durationSec));
  const ratio = expectedSeconds[difficulty] / seconds;
  if (ratio >= 1.5) return 6;
  if (ratio >= 1.15) return 4;
  if (ratio >= 0.85) return 2;
  if (ratio >= 0.6) return 1;
  return 0;
}

export function ratingDeltaForAnswer(input: RatingAnswerInput) {
  const base = baseRating[input.difficulty][input.correct ? "correct" : "wrong"];
  const pace = input.correct ? paceBonus(input.difficulty, input.durationSec) : 0;
  const streak = input.correct ? Math.min(5, Math.max(0, input.questionStreak ?? 0)) * 2 : 0;
  const comeback = input.correct && input.wasMistake ? 6 : 0;
  const mode = input.mode === "mock" ? 2 : input.mode === "battle" ? 1 : 0;
  return Math.max(1, Math.round(base + pace + streak + comeback + mode));
}

export type RatingStats = {
  earned: number;
  count: number;
  accuracy: number | null;
  avgSeconds: number | null;
  form: "Building" | "Steady" | "Sharp";
};

export function ratingStats(log: readonly AnswerLogEntry[], days = 7): RatingStats {
  const cutoff = Date.now() - days * 86_400_000;
  const recent = log.filter((entry) => {
    const at = Date.parse(entry.at);
    return Number.isFinite(at) && at >= cutoff;
  });
  const scored = recent.reduce((sum, entry) => sum + (entry.ratingDelta ?? 0), 0);
  const correct = recent.filter((entry) => entry.correct).length;
  const timed = recent.filter((entry) => typeof entry.durationSec === "number" && entry.durationSec > 0);
  const avgSeconds = timed.length
    ? Math.round(timed.reduce((sum, entry) => sum + (entry.durationSec ?? 0), 0) / timed.length)
    : null;
  const accuracy = recent.length ? correct / recent.length : null;
  const form = accuracy === null ? "Building" : accuracy >= 0.8 && avgSeconds !== null && avgSeconds <= 90 ? "Sharp" : accuracy >= 0.6 ? "Steady" : "Building";
  return { earned: scored, count: recent.length, accuracy, avgSeconds, form };
}

export function ratingPerDifficulty(log: readonly AnswerLogEntry[]) {
  const rows: Record<Difficulty, { earned: number; count: number }> = {
    easy: { earned: 0, count: 0 },
    medium: { earned: 0, count: 0 },
    hard: { earned: 0, count: 0 },
  };
  log.forEach((entry) => {
    rows[entry.difficulty].earned += entry.ratingDelta ?? 0;
    rows[entry.difficulty].count += 1;
  });
  return rows;
}
