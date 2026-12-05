export type BookTopic = {
  title: string;
  english: string;
  hinglish: string;
  example?: string;
};

export type BookExample = {
  question: string;
  steps: string[];
  answer: string;
};

export type BookFormula = {
  expression: string;
  meaning: string;
  variables: string[];
  useWhen?: string;
};

export type ChapterBook = {
  definition: string;
  hinglish: string;
  topics: BookTopic[];
  keyPoints: string[];
  mistakes: string[];
  examples: BookExample[];
  shortNotes: string[];
  formulas: BookFormula[];
  visualCues: string[];
  references: string[];
};

const cache = new Map<string, Promise<ChapterBook | null>>();

export function bookSlug(subject: string, chapter: string) {
  return `${subject}-${chapter}`
    .toLowerCase()
    .replaceAll(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function isString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function strings(value: unknown): string[] {
  return Array.isArray(value) ? value.filter(isString).map((item) => item.trim()) : [];
}

export function normalizeChapterBook(raw: unknown): ChapterBook | null {
  if (!raw || typeof raw !== "object") return null;
  const data = raw as Record<string, unknown>;
  if (!isString(data.definition) || !isString(data.hinglish)) return null;
  const topics = Array.isArray(data.topics)
    ? data.topics
        .filter((item): item is Record<string, unknown> => Boolean(item) && typeof item === "object")
        .map((item) => ({
          title: isString(item.title) ? item.title.trim() : "",
          english: isString(item.english) ? item.english.trim() : "",
          hinglish: isString(item.hinglish) ? item.hinglish.trim() : "",
          example: isString(item.example) ? item.example.trim() : "",
        }))
        .filter((item) => item.title && item.english && item.hinglish)
    : [];
  const examples = Array.isArray(data.examples)
    ? data.examples
        .filter((item): item is Record<string, unknown> => Boolean(item) && typeof item === "object")
        .map((item) => ({
          question: isString(item.question) ? item.question.trim() : "",
          steps: strings(item.steps),
          answer: isString(item.answer) ? item.answer.trim() : "",
        }))
        .filter((item) => item.question && item.steps.length && item.answer)
    : [];
  const formulas = Array.isArray(data.formulas)
    ? data.formulas
        .filter((item): item is Record<string, unknown> => Boolean(item) && typeof item === "object")
        .map((item) => {
          const variables = Array.isArray(item.variables)
            ? strings(item.variables)
            : isString(item.variables)
              ? item.variables.split(/[;,]\s*/).map((value) => value.trim()).filter(Boolean)
              : [];
          return {
            expression: isString(item.expression) ? item.expression.trim() : "",
            meaning: isString(item.meaning) ? item.meaning.trim() : "",
            variables,
            useWhen: isString(item.useWhen) ? item.useWhen.trim() : "",
          };
        })
        .filter((item) => item.expression && item.meaning && item.variables.length)
    : [];
  if (topics.length < 2 || !examples.length || !formulas.length) return null;
  return {
    definition: data.definition.trim(),
    hinglish: data.hinglish.trim(),
    topics,
    keyPoints: strings(data.keyPoints),
    mistakes: strings(data.mistakes),
    examples,
    shortNotes: strings(data.shortNotes),
    formulas,
    visualCues: strings(data.visualCues),
    references: strings(data.references),
  };
}

export function loadChapterBook(subject: string, chapter: string) {
  const slug = bookSlug(subject, chapter);
  const cached = cache.get(slug);
  if (cached) return cached;
  const request = fetch(`/study-books/${slug}.json`, { cache: "force-cache" })
    .then(async (response) => {
      if (!response.ok) return null;
      return normalizeChapterBook(await response.json());
    })
    .catch(() => null)
    .then((result) => {
      if (!result) cache.delete(slug);
      return result;
    });
  cache.set(slug, request);
  return request;
}
