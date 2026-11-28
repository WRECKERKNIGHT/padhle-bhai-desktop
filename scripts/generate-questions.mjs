#!/usr/bin/env node
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const args = process.argv.slice(2);
const flag = (name) => {
  const index = args.indexOf(`--${name}`);
  return index >= 0 ? args[index + 1] : undefined;
};

const subject = flag("subject");
const topic = flag("topic");
const count = Math.min(30, Math.max(1, Number(flag("count") ?? 10) || 10));
const difficulty = flag("difficulty") ?? "medium";
const examSlugs = (flag("exam") ?? "jee-main,neet")
  .split(",")
  .map((item) => item.trim())
  .filter(Boolean);
const out = flag("out") ?? `data/drafts/${subject?.toLowerCase() ?? "questions"}-${Date.now()}.json`;

if (!subject || !topic) {
  console.error(
    "Usage: npm run generate:questions -- --subject Physics --topic \"Rotational Motion\" [--count 10] [--difficulty medium|easy|hard] [--exam jee-main,neet] [--out file.json]",
  );
  process.exit(1);
}
if (!["easy", "medium", "hard"].includes(difficulty)) {
  console.error("Difficulty must be easy, medium or hard.");
  process.exit(1);
}

const key = process.env.OPENROUTER_API_KEY;
const model = process.env.OPENROUTER_MODEL ?? "google/gemini-2.5-flash";
const baseUrl = process.env.OPENROUTER_BASE_URL ?? "https://openrouter.ai/api/v1";
if (!key) {
  console.error("OPENROUTER_API_KEY is missing. Add it to .env.local.");
  process.exit(1);
}

const prompt = [
  `Write ${count} original, exam-style multiple-choice questions for Indian students.`,
  `Subject: ${subject}. Topic: ${topic}. Difficulty: ${difficulty}.`,
  "Each question must test one concept, use plain English with optional Roman-script Hinglish, and have exactly 4 plausible options.",
  "Do not copy any existing book, website, coaching material, or past paper verbatim.",
  "Return ONLY a JSON array. Every item must have these keys:",
  'prompt (string), options (array of exactly 4 strings), answer (0-based integer), explanation (string, 40-120 words), topic (string), difficulty (string).',
  "The explanation must state why the correct option is right and one common trap. Do not include markdown fences.",
].join("\n");

console.log(`Generating ${count} draft question(s) for ${subject} / ${topic}...`);
const response = await fetch(`${baseUrl}/chat/completions`, {
  method: "POST",
  headers: {
    Authorization: `Bearer ${key}`,
    "Content-Type": "application/json",
    "HTTP-Referer": process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
    "X-Title": "PADHLE BHAI question drafts",
  },
  body: JSON.stringify({
    model,
    messages: [
      {
        role: "system",
        content:
          "You are a careful Indian exam-question author. You write original questions and never copy a source. You return only valid JSON.",
      },
      { role: "user", content: prompt },
    ],
    temperature: 0.6,
    max_tokens: Math.min(6000, 500 + count * 320),
  }),
});

if (!response.ok) {
  const text = await response.text();
  console.error(`OpenRouter ${response.status}: ${text.slice(0, 500)}`);
  process.exit(1);
}

const payload = await response.json();
const raw = payload.choices?.[0]?.message?.content?.trim();
if (!raw) {
  console.error("OpenRouter returned an empty response.");
  process.exit(1);
}

const cleaned = raw.replace(/```json/gi, "").replace(/```/g, "").trim();
const start = cleaned.indexOf("[");
const end = cleaned.lastIndexOf("]");
if (start === -1 || end === -1) {
  console.error("Could not find a JSON array in the response.");
  process.exit(1);
}

let parsed;
try {
  parsed = JSON.parse(cleaned.slice(start, end + 1));
} catch {
  console.error("The response was not valid JSON. Nothing written.");
  process.exit(1);
}

const seen = new Set();
const accepted = [];
for (const [index, item] of parsed.entries()) {
  const where = `draft ${index + 1}`;
  const text = String(item.prompt ?? "").trim();
  const options = Array.isArray(item.options) ? item.options.map((option) => String(option).trim()) : [];
  const answer = Number(item.answer);
  const explanation = String(item.explanation ?? "").trim();
  if (text.length < 20) {
    console.warn(`${where}: prompt too short, skipped`);
    continue;
  }
  if (options.length !== 4 || new Set(options).size !== 4) {
    console.warn(`${where}: needs exactly 4 unique options, skipped`);
    continue;
  }
  if (!Number.isInteger(answer) || answer < 0 || answer > 3) {
    console.warn(`${where}: answer must be 0-3, skipped`);
    continue;
  }
  if (explanation.length < 40) {
    console.warn(`${where}: explanation too short, skipped`);
    continue;
  }
  const keyText = text.toLowerCase().replace(/\s+/g, " ");
  if (seen.has(keyText)) {
    console.warn(`${where}: duplicate prompt, skipped`);
    continue;
  }
  seen.add(keyText);
  accepted.push({
    subject,
    topic: String(item.topic ?? topic).trim() || topic,
    difficulty: ["easy", "medium", "hard"].includes(String(item.difficulty))
      ? String(item.difficulty)
      : difficulty,
    prompt: text,
    options,
    answer,
    explanation,
    xp: 40,
  });
}

if (!accepted.length) {
  console.error("No valid drafts. Nothing written.");
  process.exit(1);
}

const document = {
  source: `AI-assisted draft (${model})`,
  license: "Original AI-assisted draft. Human subject review is required before publishing.",
  status: "in_review",
  examSlugs,
  generatedAt: new Date().toISOString(),
  questions: accepted,
};

const outPath = resolve(out);
mkdirSync(resolve(outPath, ".."), { recursive: true });
writeFileSync(outPath, `${JSON.stringify(document, null, 2)}\n`, "utf8");
console.log(`Wrote ${accepted.length} draft(s) to ${outPath}`);
console.log("These are IN_REVIEW. Import with --status in_review, review every item, then publish deliberately.");
