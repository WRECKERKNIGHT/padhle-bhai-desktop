import type { AnswerLogEntry, Subject } from "./types";
import { dateKey, percent } from "./utils";

const subjectOrder: Subject[] = ["Physics", "Chemistry", "Mathematics", "Biology", "General"];

export type DailyPoint = {
  date: string;
  label: string;
  answered: number;
  correct: number;
  accuracy: number;
  xp: number;
};

export type SubjectPoint = {
  subject: Subject;
  answered: number;
  correct: number;
  accuracy: number;
};

export type TopicPoint = {
  subject: Subject;
  topic: string;
  answered: number;
  correct: number;
  accuracy: number;
};

function dayKeyOffset(daysAgo: number) {
  return dateKey(new Date(Date.now() - daysAgo * 86_400_000));
}

function shortDate(key: string) {
  return new Date(`${key}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}

export function dailyTrend(log: AnswerLogEntry[], days = 14): DailyPoint[] {
  const buckets = new Map<string, { answered: number; correct: number; xp: number }>();
  for (const entry of log) {
    const key = dateKey(new Date(entry.at));
    const bucket = buckets.get(key) ?? { answered: 0, correct: 0, xp: 0 };
    bucket.answered += 1;
    bucket.correct += entry.correct ? 1 : 0;
    bucket.xp += entry.xp;
    buckets.set(key, bucket);
  }

  return Array.from({ length: days }, (_, index) => {
    const key = dayKeyOffset(days - 1 - index);
    const bucket = buckets.get(key) ?? { answered: 0, correct: 0, xp: 0 };
    return {
      date: key,
      label: shortDate(key),
      answered: bucket.answered,
      correct: bucket.correct,
      accuracy: percent(bucket.correct, bucket.answered),
      xp: bucket.xp,
    };
  });
}

export function subjectAccuracy(log: AnswerLogEntry[]): SubjectPoint[] {
  const buckets = new Map<Subject, { answered: number; correct: number }>();
  for (const entry of log) {
    const bucket = buckets.get(entry.subject) ?? { answered: 0, correct: 0 };
    bucket.answered += 1;
    bucket.correct += entry.correct ? 1 : 0;
    buckets.set(entry.subject, bucket);
  }
  return subjectOrder
    .map((subject) => {
      const bucket = buckets.get(subject) ?? { answered: 0, correct: 0 };
      return {
        subject,
        answered: bucket.answered,
        correct: bucket.correct,
        accuracy: percent(bucket.correct, bucket.answered),
      };
    })
    .filter((row) => row.answered > 0)
    .sort((a, b) => b.answered - a.answered);
}

export function weakTopics(log: AnswerLogEntry[], minAttempts = 3, limit = 5): TopicPoint[] {
  const buckets = new Map<string, TopicPoint>();
  for (const entry of log) {
    const key = `${entry.subject}::${entry.topic}`;
    const bucket = buckets.get(key) ?? {
      subject: entry.subject,
      topic: entry.topic,
      answered: 0,
      correct: 0,
      accuracy: 0,
    };
    bucket.answered += 1;
    bucket.correct += entry.correct ? 1 : 0;
    bucket.accuracy = percent(bucket.correct, bucket.answered);
    buckets.set(key, bucket);
  }
  return Array.from(buckets.values())
    .filter((row) => row.answered >= minAttempts && row.accuracy < 80)
    .sort((a, b) => a.accuracy - b.accuracy || b.answered - a.answered)
    .slice(0, limit);
}

export function studyDays(log: AnswerLogEntry[], days = 14) {
  const keys = new Set(log.map((entry) => dateKey(new Date(entry.at))));
  return Array.from({ length: days }, (_, index) => keys.has(dayKeyOffset(days - 1 - index)));
}

export function recentAccuracy(log: AnswerLogEntry[], days = 7) {
  const cutoff = Date.now() - days * 86_400_000;
  const recent = log.filter((entry) => new Date(entry.at).getTime() >= cutoff);
  return percent(
    recent.filter((entry) => entry.correct).length,
    recent.length,
  );
}

export function modeMix(log: AnswerLogEntry[]) {
  const buckets = new Map<AnswerLogEntry["mode"], number>();
  for (const entry of log) {
    buckets.set(entry.mode, (buckets.get(entry.mode) ?? 0) + 1);
  }
  return Array.from(buckets.entries())
    .map(([mode, count]) => ({ mode, count }))
    .sort((a, b) => b.count - a.count);
}

export function practiceHref(subject: Subject, topic: string) {
  return `/app/practice?subject=${encodeURIComponent(subject)}&chapter=${encodeURIComponent(topic)}`;
}
