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
    const entryRe = /(\w[\w ]*):\s*\[([\s\S]*?)\]/g;
    let entry;
    while ((entry = entryRe.exec(nineBlock[1]))) {
      for (const name of parseArray(entry[2])) add(entry[1].trim(), name);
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
  return topics.length >= 2 && examples.length >= 1 && formulas.length >= 1;
}

function promptFor(subject, chapter) {
  return `You are authoring original study content for an Indian teen exam-prep app (age 14-18). Write a single chapter book for: subject "${subject}", chapter "${chapter}".

Rules:
- Original content only. Do NOT copy NCERT or any book text verbatim.
- English explanation + friendly Hinglish (Roman script, no Devanagari) for the teen tone.
- Exam-focused, accurate, safe for minors. No real statistics you cannot verify, no brand names, no shame or rank pressure.
- Give 4-6 topics, 6-10 keyPoints, 4-6 mistakes (format "Mistake: ... Correction: ..."), 2-3 worked examples with steps, 6-10 shortNotes, 2-3 visualCues (how to draw/diagram), 2-3 references (generic like "NCERT Class X <Subject>") .
- formulas: 1-3 entries. Even for non-math subjects, use a rule/framework (e.g. grammar structure, process flow) as the "expression", with a clear meaning and the parts listed in "variables".
- Return ONLY valid minified JSON matching exactly:
{"definition":string,"hinglish":string,"topics":[{"title":string,"english":string,"hinglish":string,"example":string}],"keyPoints":string[],"mistakes":string[],"examples":[{"question":string,"steps":string[],"answer":string}],"shortNotes":string[],"formulas":[{"expression":string,"meaning":string,"variables":string[],"useWhen":string}],"visualCues":string[],"references":string[]}`;
}

async function callModel(env, subject, chapter) {
  const base = (env.OPENROUTER_BASE_URL || "https://openrouter.ai/api/v1").replace(/\/$/, "");
  const model = env.OPENROUTER_MODEL || "google/gemini-3.8-flash";
  const maxTokens = Math.max(1200, Number(env.OPENROUTER_MAX_TOKENS) || 1200);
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
      temperature: 0.5,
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
  const cleaned = content.replace(/^```json\s*/i, "").replace(/```\s*$/i, "").trim();
  let book;
  try {
    book = JSON.parse(cleaned);
  } catch {
    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");
    book = JSON.parse(cleaned.slice(start, end + 1));
  }
  return { book, usage };
}

async function generateOne(env, item, attempt = 1) {
  try {
    const { book, usage } = await callModel(env, item.subject, item.chapter);
    if (!isValidBook(book)) throw new Error("model returned incomplete book");
    const file = join(BOOKS_DIR, `${item.slug}.json`);
    writeFileSync(file, JSON.stringify(book));
    return { ok: true, slug: item.slug, usage };
  } catch (error) {
    if (attempt < 2) {
      await new Promise((r) => setTimeout(r, 800));
      return generateOne(env, item, attempt + 1);
    }
    return { ok: false, slug: item.slug, error: error.message };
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

  const all = collectChapters();
  const have = existingSlugs();
  let missing = all.filter((item) => !have.has(item.slug));

  if (args.only) missing = missing.filter((item) => item.slug === args.only);
  if (args.limit) missing = missing.slice(0, Number(args.limit));

  console.log(`Total chapters: ${all.length} | existing books: ${have.size} | missing: ${missing.length}`);
  if (args.dry) {
    for (const item of missing) console.log(`${item.slug}  (${item.subject} / ${item.chapter})`);
    return;
  }
  if (!env.OPENROUTER_API_KEY) {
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
