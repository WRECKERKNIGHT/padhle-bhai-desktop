import { readFileSync, writeFileSync, existsSync, readdirSync } from "node:fs";
import { join } from "node:path";

const ROOT = process.cwd();
const BOOKS_DIR = join(ROOT, "public", "study-books");

function loadEnv() {
  const path = join(ROOT, ".env.local");
  if (!existsSync(path)) return {};
  const env = {};
  for (const line of readFileSync(path, "utf8").split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (!match) continue;
    let value = match[2].trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    env[match[1]] = value;
  }
  return env;
}

function slug(subject, chapter) {
  return `${subject}-${chapter}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function parseArray(inner) {
  const cleaned = inner
    .replace(/\/\/.*$/gm, "")
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/,\s*([\]}])/g, "$1")
    .trim()
    .replace(/,\s*$/, "");
  if (!cleaned) return [];
  try {
    return JSON.parse(`[${cleaned}]`);
  } catch {
    return [];
  }
}

function collectChapters() {
  const pairs = new Map();
  const add = (subject, chapter) => {
    if (!subject || !chapter) return;
    const key = slug(subject, chapter);
    if (!pairs.has(key)) pairs.set(key, { subject, chapter });
  };

  const syllabus = readFileSync(join(ROOT, "src", "lib", "syllabus.ts"), "utf8");
  const varSubjects = {
    physics: "Physics",
    chemistry: "Chemistry",
    mathematics: "Mathematics",
    biology: "Biology",
    general: "General",
  };
  for (const [variable, subject] of Object.entries(varSubjects)) {
    const block = syllabus.match(new RegExp(`const ${variable}: string\\[\\] = \\[([\\s\\S]*?)\\];`));
    if (block) for (const name of parseArray(block[1])) add(subject, name);
  }
  const listRe = /chapterList\("([^"]+)",\s*\[([\s\S]*?)\]\)/g;
  let m;
  while ((m = listRe.exec(syllabus))) {
    for (const name of parseArray(m[2])) add(m[1], name);
  }

  const library = readFileSync(join(ROOT, "src", "lib", "study-library.ts"), "utf8");
  const nineBlock = library.match(/const classNineChapters: Record<string, string\[\]> = \{([\s\S]*?)\n\};/);
  if (nineBlock) {
    const entryRe = /(?:"([^"]+)"|(\w[\w ]*)):\s*\[([\s\S]*?)\]/g;
    let entry;
    while ((entry = entryRe.exec(nineBlock[1]))) {
      const key = entry[1] || entry[2];
      if (!key) continue;
      for (const name of parseArray(entry[3])) add(key.trim(), name);
    }
  }
  const tenBlock = library.match(/const classTenEnglish = \[([\s\S]*?)\];/);
  if (tenBlock) for (const name of parseArray(tenBlock[1])) add("English", name);
  const seniorBlock = library.match(/const seniorEnglish: Record<StudyClass, string\[\]> = \{([\s\S]*?)\n\};/);
  if (seniorBlock) {
    const entryRe = /\b(\d+):\s*\[([\s\S]*?)\]/g;
    let entry;
    while ((entry = entryRe.exec(seniorBlock[1]))) {
      for (const name of parseArray(entry[2])) add("English", name);
    }
  }

  return [...pairs.entries()].map(([key, value]) => ({ slug: key, ...value }));
}

function existingSlugs() {
  if (!existsSync(BOOKS_DIR)) return new Set();
  return new Set(readdirSync(BOOKS_DIR).filter((f) => f.endsWith(".json")).map((f) => f.replace(/\.json$/, "")));
}

function readBook(item) {
  try {
    return JSON.parse(readFileSync(join(BOOKS_DIR, `${item.slug}.json`), "utf8"));
  } catch {
    return null;
  }
}

function isShallow(book) {
  if (!book) return true;
  return (
    (book.definition?.length ?? 0) < 700 ||
    (book.topics?.length ?? 0) < 8 ||
    (book.keyPoints?.length ?? 0) < 10 ||
    (book.shortNotes?.length ?? 0) < 10
  );
}

function isValidBook(book) {
  if (!book || typeof book !== "object") return false;
  const text = (v) => typeof v === "string" && v.trim().length > 0;
  if (!text(book.definition) || !text(book.hinglish)) return false;
  const topics = Array.isArray(book.topics) ? book.topics.filter((t) => t && text(t.title) && text(t.english) && text(t.hinglish)) : [];
  const examples = Array.isArray(book.examples)
    ? book.examples.filter((e) => e && text(e.question) && Array.isArray(e.steps) && e.steps.length && text(e.answer))
    : [];
  const formulas = Array.isArray(book.formulas)
    ? book.formulas.filter((f) => f && text(f.expression) && text(f.meaning) && Array.isArray(f.variables) && f.variables.length)
    : [];
  const keyPoints = Array.isArray(book.keyPoints) ? book.keyPoints.filter(text) : [];
  const mistakes = Array.isArray(book.mistakes) ? book.mistakes.filter(text) : [];
  const shortNotes = Array.isArray(book.shortNotes) ? book.shortNotes.filter(text) : [];
  return (
    topics.length >= 8 &&
    examples.length >= 4 &&
    formulas.length >= 4 &&
    keyPoints.length >= 12 &&
    mistakes.length >= 6 &&
    shortNotes.length >= 12
  );
}

function promptFor(subject, chapter) {
  return `You are authoring original, textbook-depth study content for an Indian teen exam-prep app (age 14-18). Write a complete chapter book for: subject "${subject}", chapter "${chapter}".

Think like a patient teacher writing a real school textbook chapter, not a summary.

Rules:
- Original content only. Do NOT copy NCERT or any book text verbatim.
- English explanation + friendly Hinglish (Roman script, no Devanagari) for the teen tone.
- Exam-focused, accurate, safe for minors. No invented statistics, dates or exam rules. No brand names. No shame or rank pressure.
- definition: 120-180 words. Start from the real-world idea, then define the chapter precisely.
- hinglish: 80-120 words. Warm senior-to-junior explanation of why this chapter matters.
- topics: 8-10 core topics in teaching order. Each topic needs a clear title, English explanation of 180-260 words with cause-effect and one worked reasoning, Hinglish explanation of 80-120 words, and one short example/demonstration.
- keyPoints: 12-16 sharp, self-contained revision points.
- mistakes: 6-8 entries in the exact format "Mistake: ... Correction: ...".
- examples: 4-6 fully worked examples. steps must have 5-8 clear steps. answer must include units or a one-line check.
- shortNotes: 12-18 one-line facts, definitions or memory hooks.
- formulas: 4-8 entries. Even for non-math subjects, use a rule/framework (grammar structure, process flow, map rule) as the "expression" with meaning, variables, and useWhen.
- visualCues: 4-6 concrete diagrams or table layouts a student can draw on paper.
- references: 2-4 generic sources such as "NCERT Class X Science" or "Standard practical handbook".
- Never use LaTeX, backslashes, or dollar signs anywhere. Write every formula and chemical equation in plain text: x^2, H2SO4, sqrt(2), 1/2, ->, <=, degrees C.
- Use plain ASCII double quotes only. Do not put unescaped double quotes inside a string. Prefer no quotes inside sentences.
- The response must be complete and valid JSON. Include at least 8 topics, 12 keyPoints, 12 shortNotes, 6 mistakes, 4 examples and 4 formulas.
- Return ONLY valid minified JSON matching exactly:
{"definition":string,"hinglish":string,"topics":[{"title":string,"english":string,"hinglish":string,"example":string}],"keyPoints":string[],"mistakes":string[],"examples":[{"question":string,"steps":string[],"answer":string}],"shortNotes":string[],"formulas":[{"expression":string,"meaning":string,"variables":string[],"useWhen":string}],"visualCues":string[],"references":string[]}`;
}

const BOOK_SCHEMA = {
  type: "OBJECT",
  properties: {
    definition: { type: "STRING" },
    hinglish: { type: "STRING" },
    topics: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          title: { type: "STRING" },
          english: { type: "STRING" },
          hinglish: { type: "STRING" },
          example: { type: "STRING" },
        },
        required: ["title", "english", "hinglish", "example"],
      },
    },
    keyPoints: { type: "ARRAY", items: { type: "STRING" } },
    mistakes: { type: "ARRAY", items: { type: "STRING" } },
    examples: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          question: { type: "STRING" },
          steps: { type: "ARRAY", items: { type: "STRING" } },
          answer: { type: "STRING" },
        },
        required: ["question", "steps", "answer"],
      },
    },
    shortNotes: { type: "ARRAY", items: { type: "STRING" } },
    formulas: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          expression: { type: "STRING" },
          meaning: { type: "STRING" },
          variables: { type: "ARRAY", items: { type: "STRING" } },
          useWhen: { type: "STRING" },
        },
        required: ["expression", "meaning", "variables", "useWhen"],
      },
    },
    visualCues: { type: "ARRAY", items: { type: "STRING" } },
    references: { type: "ARRAY", items: { type: "STRING" } },
  },
  required: ["definition", "hinglish", "topics", "keyPoints", "mistakes", "examples", "shortNotes", "formulas", "visualCues", "references"],
  propertyOrdering: ["definition", "hinglish", "topics", "keyPoints", "mistakes", "examples", "shortNotes", "formulas", "visualCues", "references"],
};

let PROVIDER = "openrouter";

function firstJsonObject(text) {
  const start = text.indexOf("{");
  if (start < 0) return null;
  let depth = 0;
  let inString = false;
  let escaped = false;
  for (let i = start; i < text.length; i += 1) {
    const ch = text[i];
    if (inString) {
      if (escaped) escaped = false;
      else if (ch === "\\") escaped = true;
      else if (ch === '"') inString = false;
      continue;
    }
    if (ch === '"') inString = true;
    else if (ch === "{") depth += 1;
    else if (ch === "}") {
      depth -= 1;
      if (depth === 0) return text.slice(start, i + 1);
    }
  }
  return null;
}

function parseBook(content) {
  const cleaned = content.replace(/^```json\s*/i, "").replace(/```\s*$/i, "").trim();
  const candidates = [cleaned, firstJsonObject(cleaned)].filter(Boolean);
  for (const candidate of candidates) {
    try {
      return JSON.parse(candidate);
    } catch {
      try {
        return JSON.parse(candidate.replace(/,\s*([\]}])/g, "$1"));
      } catch {}
    }
  }
  throw new Error("Model output was not valid JSON.");
}

async function callGemini(env, subject, chapter) {
  const key = env.GEMINI_API_KEY;
  if (!key) throw new Error("GEMINI_API_KEY missing in .env.local or environment");
  const model = env.GEMINI_MODEL || "gemini-3.8-flash";
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: "You output only valid JSON. No markdown fences, no commentary." }] },
        contents: [{ role: "user", parts: [{ text: promptFor(subject, chapter) }] }],
        generationConfig: {
          temperature: 0.55,
          maxOutputTokens: Math.max(4096, Number(env.GEMINI_MAX_TOKENS) || 8192),
          responseMimeType: "application/json",
          responseSchema: BOOK_SCHEMA,
        },
      }),
    },
  );
  if (!response.ok) {
    const text = await response.text();
    throw new Error(`HTTP ${response.status}: ${text.slice(0, 240)}`);
  }
  const data = await response.json();
  const content = (data?.candidates?.[0]?.content?.parts ?? []).map((part) => part.text ?? "").join("");
  const finish = data?.candidates?.[0]?.finishReason;
  if (!content) throw new Error(`Gemini returned an empty response (${finish ?? "unknown"}).`);
  if (finish && finish !== "STOP") throw new Error(`Gemini stopped early: ${finish}`);
  return {
    book: parseBook(content),
    usage: {
      prompt_tokens: data?.usageMetadata?.promptTokenCount ?? 0,
      completion_tokens: data?.usageMetadata?.candidatesTokenCount ?? 0,
    },
  };
}

async function callModel(env, subject, chapter) {
  if (PROVIDER === "gemini") return callGemini(env, subject, chapter);
  const base = (env.OPENROUTER_BASE_URL || "https://openrouter.ai/api/v1").replace(/\/$/, "");
  const model = env.OPENROUTER_MODEL || "google/gemini-3.8-flash";
  const maxTokens = Math.max(6000, Number(env.OPENROUTER_MAX_TOKENS) || 0);
  const response = await fetch(`${base}/chat/completions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.OPENROUTER_API_KEY}`,
      "Content-Type": "application/json",
      "HTTP-Referer": env.NEXT_PUBLIC_SITE_URL || "https://padhle-bhai-three.vercel.app",
      "X-Title": "PADHLE MITTAR Study Books",
    },
    body: JSON.stringify({
      model,
      temperature: 0.55,
      max_tokens: maxTokens,
      messages: [
        { role: "system", content: "You output only valid JSON. No markdown fences, no commentary." },
        { role: "user", content: promptFor(subject, chapter) },
      ],
    }),
  });
  if (!response.ok) {
    const text = await response.text();
    throw new Error(`HTTP ${response.status}: ${text.slice(0, 200)}`);
  }
  const data = await response.json();
  const content = data?.choices?.[0]?.message?.content ?? "";
  const usage = data?.usage ?? {};
  return { book: parseBook(content), usage };
}

async function generateOne(env, item, attempt = 1) {
  try {
    const { book, usage } = await callModel(env, item.subject, item.chapter);
    if (!isValidBook(book)) throw new Error("model returned incomplete book");
    const file = join(BOOKS_DIR, `${item.slug}.json`);
    writeFileSync(file, JSON.stringify(book));
    return { ok: true, slug: item.slug, usage };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    const retryable = /HTTP (429|500|502|503|504)|temporarily|rate.?limit|empty response|stopped early/i.test(message);
    if (retryable && attempt < 4) {
      await new Promise((r) => setTimeout(r, attempt * 20_000));
      return generateOne(env, item, attempt + 1);
    }
    if (attempt < 2) {
      await new Promise((r) => setTimeout(r, 800));
      return generateOne(env, item, attempt + 1);
    }
    return { ok: false, slug: item.slug, error: message };
  }
}

async function pool(items, worker, size) {
  const results = [];
  let index = 0;
  const runners = Array.from({ length: Math.min(size, items.length) }, async () => {
    while (index < items.length) {
      const current = items[index++];
      results.push(await worker(current));
    }
  });
  await Promise.all(runners);
  return results;
}

async function main() {
  const env = { ...loadEnv(), ...process.env };
  const args = Object.fromEntries(
    process.argv.slice(2).map((arg) => {
      const [key, value] = arg.replace(/^--/, "").split("=");
      return [key, value ?? true];
    }),
  );

  PROVIDER = String(args.provider || (args.gemini ? "gemini" : "openrouter"));
  const all = collectChapters();
  const have = existingSlugs();
  const missingAll = all.filter((item) => !have.has(item.slug));
  const shallow = all.filter((item) => have.has(item.slug) && isShallow(readBook(item)));
  let targets = args.enrich ? shallow : args.force ? all : missingAll;

  if (args.subject) targets = targets.filter((item) => item.subject.toLowerCase() === String(args.subject).toLowerCase());
  if (args.only) targets = targets.filter((item) => item.slug === args.only);
  if (args.limit) targets = targets.slice(0, Number(args.limit));

  console.log(
    `Total chapters: ${all.length} | existing books: ${have.size} | missing: ${missingAll.length} | shallow: ${shallow.length} | targets: ${targets.length}`,
  );
  if (args.dry) {
    for (const item of targets) console.log(`${item.slug}  (${item.subject} / ${item.chapter})`);
    return;
  }
  const missing = targets;
  if (PROVIDER === "gemini" && !env.GEMINI_API_KEY) {
    console.error("GEMINI_API_KEY missing in .env.local or environment");
    process.exit(1);
  }
  if (PROVIDER !== "gemini" && !env.OPENROUTER_API_KEY) {
    console.error("OPENROUTER_API_KEY missing in .env.local or environment");
    process.exit(1);
  }
  if (!missing.length) {
    console.log("Nothing to generate.");
    return;
  }

  let done = 0;
  let inTokens = 0;
  let outTokens = 0;
  const failures = [];
  const results = await pool(
    missing,
    async (item) => {
      const result = await generateOne(env, item);
      done += 1;
      if (result.ok) {
        inTokens += result.usage?.prompt_tokens ?? 0;
        outTokens += result.usage?.completion_tokens ?? 0;
        console.log(`[${done}/${missing.length}] ok   ${item.slug}`);
      } else {
        failures.push(result);
        console.log(`[${done}/${missing.length}] FAIL ${item.slug} -> ${result.error}`);
      }
      return result;
    },
    Number(args.concurrency) || 3,
  );

  const ok = results.filter((r) => r.ok).length;
  console.log(`\nDone. Generated ${ok}/${missing.length}. Tokens: ~${inTokens} in / ~${outTokens} out.`);
  if (failures.length) {
    console.log(`Failures (${failures.length}):`);
    for (const failure of failures) console.log(`  ${failure.slug}: ${failure.error}`);
    process.exitCode = 1;
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
