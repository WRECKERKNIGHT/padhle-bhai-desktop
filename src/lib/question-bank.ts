import { z } from "zod";
import { bookQuestions } from "./book-questions";
import { examBankQuestions } from "./exam-bank";
import { importedMeta, importedQuestions } from "./imported-seed";
import { forgedQuestions } from "./question-forge";
import { questions } from "./seed";
import type { Difficulty, Question, QuestionStatus, Subject } from "./types";

export const questionSchema = z
  .object({
    id: z.string().min(3).regex(/^[a-z]+-\d{3,6}$/, "id must look like subject-001 or subject-1001"),
    subject: z.enum(["Physics", "Chemistry", "Mathematics", "Biology", "General"]),
    topic: z.string().min(2),
    difficulty: z.enum(["easy", "medium", "hard"]),
    prompt: z.string().min(12),
    options: z.array(z.string().min(1)).min(2).max(6),
    answer: z.number().int().nonnegative(),
    explanation: z.string().min(20),
    xp: z.number().int().positive(),
    examSlugs: z.array(z.string()).optional(),
    pyqYear: z.number().int().min(2000).max(2100).optional(),
    pyqPaper: z.string().optional(),
    source: z.enum(["original", "pyq-style", "imported"]).optional(),
  })
  .refine((question) => question.answer < question.options.length, {
    message: "answer index is outside the options array",
    path: ["answer"],
  });

export type Provenance = {
  source: string;
  license: string;
  author: string;
  reviewer: string;
  reviewedAt: string | null;
};

export type QuestionRecord = {
  question: Question;
  status: QuestionStatus;
  examSlugs: string[];
  provenance: Provenance;
  createdAt: string;
};

const examBySubject: Record<string, string[]> = {
  Physics: ["jee-main", "jee-advanced", "neet", "cbse-12"],
  Chemistry: ["jee-main", "jee-advanced", "neet", "cbse-12"],
  Mathematics: ["jee-main", "jee-advanced", "cbse-12", "bitsat"],
  Biology: ["neet", "cbse-12"],
  General: ["cuet", "cbse-12"],
};

const coreQuestions: QuestionRecord[] = questions.map((question, index) => {
  const inReview = index % 11 === 0;
  return {
    question,
    status: inReview ? "in_review" : "published",
    examSlugs: examBySubject[question.subject] ?? ["jee-main"],
    provenance: {
      source: "Original question written in-house from public syllabus and past-paper patterns.",
      license: "Proprietary — PADHLE MITTAR",
      author: index % 2 === 0 ? "content-desk" : "subject-desk",
      reviewer: inReview ? "review-queue" : "review-desk",
      reviewedAt: inReview ? null : "2026-11-01",
    },
    createdAt: "2026-11-01",
  };
});

const bookRecords: QuestionRecord[] = bookQuestions.map((question) => ({
  question,
  status: "published",
  examSlugs: examBySubject[question.subject] ?? ["jee-main"],
  provenance: {
    source: "Original book-style question written in-house from public syllabus and past-paper patterns.",
    license: "Proprietary - PADHLE MITTAR",
    author: "content-desk",
    reviewer: "review-desk",
    reviewedAt: "2026-11-10",
  },
  createdAt: "2026-11-10",
}));

const importedStatus: QuestionStatus =
  importedMeta.status === "in_review" ? "in_review" : importedMeta.status === "draft" ? "draft" : "published";

const importedRecords: QuestionRecord[] = importedQuestions.map((question) => ({
  question,
  status: importedStatus,
  examSlugs: importedMeta.examSlugs.length
    ? importedMeta.examSlugs
    : examBySubject[question.subject] ?? ["jee-main"],
  provenance: {
    source: importedMeta.source || "Imported licensed bank",
    license: importedMeta.license || "License not recorded",
    author: importedMeta.source || "licensed-bank",
    reviewer: "import-review",
    reviewedAt: importedStatus === "published" ? importedMeta.importedAt?.slice(0, 10) ?? null : null,
  },
  createdAt: importedMeta.importedAt?.slice(0, 10) ?? "2026-11-01",
}));

const generatedRecords: QuestionRecord[] = examBankQuestions.map((question) => ({
  question,
  status: "published",
  examSlugs: question.examSlugs ?? examBySubject[question.subject] ?? ["jee-main"],
  provenance: {
    source: "Original question generated in-house from public syllabus and past-paper patterns.",
    license: "Proprietary - PADHLE MITTAR",
    author: "content-desk",
    reviewer: "review-desk",
    reviewedAt: "2026-11-08",
  },
  createdAt: "2026-11-08",
}));

const forgedRecords: QuestionRecord[] = forgedQuestions.map((question) => ({
  question,
  status: "published",
  examSlugs: question.examSlugs ?? examBySubject[question.subject] ?? ["jee-main"],
  provenance: {
    source: "Original exam-pattern question generated in-house from public syllabus and past-paper patterns.",
    license: "Proprietary - PADHLE MITTAR",
    author: "question-forge",
    reviewer: "review-desk",
    reviewedAt: "2026-11-15",
  },
  createdAt: "2026-11-15",
}));

export const questionBank: QuestionRecord[] = [
  ...coreQuestions,
  ...bookRecords,
  ...importedRecords,
  ...generatedRecords,
  ...forgedRecords,
];

export const publishedQuestions = questionBank
  .filter((record) => record.status === "published")
  .map((record) => record.question);

export const publishedQuestionById = new Map(publishedQuestions.map((question) => [question.id, question]));

const recordById = new Map(questionBank.map((record) => [record.question.id, record]));

export function examSlugsForQuestion(question: Question) {
  return recordById.get(question.id)?.examSlugs ?? question.examSlugs ?? examBySubject[question.subject] ?? ["jee-main"];
}

const examIndex = new Map<string, Question[]>();
for (const question of publishedQuestions) {
  for (const slug of examSlugsForQuestion(question)) {
    const bucket = examIndex.get(slug);
    if (bucket) bucket.push(question);
    else examIndex.set(slug, [question]);
  }
}

export function questionsForExam(exam: string) {
  return examIndex.get(exam) ?? [];
}

export function questionsForExamDifficulty(exam: string, difficulty: Difficulty | "All") {
  const pool = questionsForExam(exam);
  return difficulty === "All" ? pool : pool.filter((question) => question.difficulty === difficulty);
}

export function pyqQuestionsForExam(exam: string) {
  return questionsForExam(exam).filter((question) => question.source === "pyq-style" || question.pyqYear);
}

const subjectOrder: Subject[] = ["Physics", "Chemistry", "Mathematics", "Biology", "General"];

export function examSubjects(exam: string): Subject[] {
  const present = new Set(questionsForExam(exam).map((question) => question.subject));
  return subjectOrder.filter((subject) => present.has(subject));
}

export function validateQuestion(input: unknown) {
  const result = questionSchema.safeParse(input);
  return result.success
    ? { ok: true as const, data: result.data }
    : {
        ok: false as const,
        issues: result.error.issues.map((issue) => ({
          path: issue.path.join("."),
          message: issue.message,
        })),
      };
}

type BankIssue = { id: string; path: string; message: string };

let cachedIssues: BankIssue[] | null = null;

export function bankIssues() {
  if (!cachedIssues) {
    cachedIssues = questionBank.flatMap<BankIssue>((record) => {
      const result = validateQuestion(record.question);
      const issues = result.ok ? [] : result.issues;
      if (record.status === "published" && !record.provenance.reviewedAt) {
        issues.push({ path: `${record.question.id}.reviewedAt`, message: "published question has no review date" });
      }
      if (new Set(record.question.options).size !== record.question.options.length) {
        issues.push({ path: `${record.question.id}.options`, message: "duplicate option text" });
      }
      return issues.map((issue) => ({ id: record.question.id, ...issue }));
    });
  }
  return cachedIssues;
}

type BankSummary = ReturnType<typeof computeSummary>;

let cachedSummary: BankSummary | null = null;

function computeSummary() {
  const bySubject = publishedQuestions.reduce<Record<string, number>>((acc, question) => {
    acc[question.subject] = (acc[question.subject] ?? 0) + 1;
    return acc;
  }, {});
  const byDifficulty = publishedQuestions.reduce<Record<string, number>>((acc, question) => {
    acc[question.difficulty] = (acc[question.difficulty] ?? 0) + 1;
    return acc;
  }, {});
  const byExam = Array.from(examIndex.entries()).reduce<Record<string, number>>((acc, [slug, list]) => {
    acc[slug] = list.length;
    return acc;
  }, {});
  return {
    total: questionBank.length,
    published: publishedQuestions.length,
    draft: questionBank.filter((record) => record.status === "draft").length,
    inReview: questionBank.filter((record) => record.status === "in_review").length,
    bySubject,
    byDifficulty,
    byExam,
    duplicatePrompts: questionBank.length - new Set(questionBank.map((record) => record.question.prompt)).size,
  };
}

export function bankSummary() {
  if (!cachedSummary) cachedSummary = computeSummary();
  return cachedSummary;
}
