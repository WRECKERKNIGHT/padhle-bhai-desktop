#!/usr/bin/env node
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const args = process.argv.slice(2);
const file = args.find((arg) => !arg.startsWith("--"));
const flag = (name) => {
  const index = args.indexOf(`--${name}`);
  return index >= 0 ? args[index + 1] : undefined;
};
const dryRun = args.includes("--dry-run");

if (!file) {
  console.error("Usage: npm run import:questions -- <file.json|file.csv> [--source \"Bank\"] [--license \"Ref\"] [--exam jee-main,neet] [--status published|in_review] [--dry-run]");
  process.exit(1);
}

const subjectAliases = {
  physics: "Physics",
  phy: "Physics",
  chemistry: "Chemistry",
  chem: "Chemistry",
  mathematics: "Mathematics",
  maths: "Mathematics",
  math: "Mathematics",
  mat: "Mathematics",
  biology: "Biology",
  bio: "Biology",
  general: "General",
  aptitude: "General",
  reasoning: "General",
};

const prefixBySubject = {
  Physics: "phy",
  Chemistry: "chem",
  Mathematics: "mat",
  Biology: "bio",
  General: "gen",
};

function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = "";
  let quoted = false;

  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];
    if (quoted) {
      if (char === '"' && text[index + 1] === '"') {
        field += '"';
        index += 1;
      } else if (char === '"') {
        quoted = false;
      } else {
        field += char;
      }
      continue;
    }
    if (char === '"') {
      quoted = true;
    } else if (char === ",") {
      row.push(field);
      field = "";
    } else if (char === "\n") {
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else if (char !== "\r") {
      field += char;
    }
  }
  if (field || row.length) {
    row.push(field);
    rows.push(row);
  }

  const [header, ...body] = rows.filter((entry) => entry.some((cell) => cell.trim()));
  if (!header) return [];
  const keys = header.map((cell) => cell.trim().toLowerCase());
  return body.map((entry) =>
    Object.fromEntries(keys.map((key, index) => [key, (entry[index] ?? "").trim()])),
  );
}

function readInput(path) {
  const raw = readFileSync(path, "utf8");
  if (path.toLowerCase().endsWith(".json")) {
    const parsed = JSON.parse(raw.replace(/^\uFEFF/, ""));
    if (Array.isArray(parsed)) return { meta: {}, questions: parsed };
    return { meta: parsed, questions: parsed.questions ?? [] };
  }
  return { meta: {}, questions: parseCsv(raw) };
}

function pickOptions(raw) {
  if (Array.isArray(raw.options)) return raw.options.map(String);
  if (typeof raw.options === "string" && raw.options.trim()) {
    return raw.options.split(/\s*\|\s*|\s*;\s*/).map((option) => option.trim()).filter(Boolean);
  }
  const letters = ["a", "b", "c", "d", "e", "f"];
  const fromColumns = letters
    .map((letter) => raw[`option${letter}`] ?? raw[`option_${letter}`] ?? raw[`option${letter.toUpperCase()}`])
    .filter((value) => value !== undefined && String(value).trim() !== "")
    .map((value) => String(value).trim());
  return fromColumns;
}

function parseAnswer(raw, optionCount) {
  const value = raw.answer ?? raw.answer_index ?? raw.correct ?? raw.correct_option;
  if (value === undefined || value === null || String(value).trim() === "") return null;
  const text = String(value).trim();
  if (/^[a-f]$/i.test(text)) return text.toLowerCase().charCodeAt(0) - 97;
  const numeric = Number(text);
  if (Number.isInteger(numeric) && numeric >= 0 && numeric < optionCount) return numeric;
  if (Number.isInteger(numeric) && numeric >= 1 && numeric <= optionCount) return numeric - 1;
  return null;
}

function normalizeSubject(raw) {
  const key = String(raw.subject ?? raw.subject_name ?? "").trim().toLowerCase();
  return subjectAliases[key] ?? null;
}

const { meta, questions: sourceQuestions } = readInput(resolve(file));
const source = flag("source") ?? meta.source;
const license = flag("license") ?? meta.license;
const status = flag("status") ?? meta.status ?? "published";
const examSlugs = (flag("exam") ?? (Array.isArray(meta.examSlugs) ? meta.examSlugs.join(",") : meta.examSlugs ?? ""))
  .split(",")
  .map((slug) => slug.trim())
  .filter(Boolean);

if (!source || !license) {
  console.error("Refusing to import without provenance. Pass --source and --license (or include both in the JSON root).");
  process.exit(1);
}
if (!["published", "in_review", "draft"].includes(status)) {
  console.error("Status must be published, in_review or draft.");
  process.exit(1);
}
if (!sourceQuestions.length) {
  console.error("No questions found in the file.");
  process.exit(1);
}

const issues = [];
const seenIds = new Set();
const seenPrompts = new Set();
const normalized = [];

sourceQuestions.forEach((raw, index) => {
  const where = `row ${index + 1}`;
  const subject = normalizeSubject(raw);
  if (!subject) {
    issues.push(`${where}: unknown subject "${raw.subject ?? ""}"`);
    return;
  }

  const options = pickOptions(raw).map((option) => String(option).trim()).filter(Boolean);
  if (options.length < 2 || options.length > 6) {
    issues.push(`${where}: expected 2-6 options, got ${options.length}`);
    return;
  }
  if (new Set(options).size !== options.length) {
    issues.push(`${where}: duplicate option text`);
    return;
  }

  const answer = parseAnswer(raw, options.length);
  if (answer === null) {
    issues.push(`${where}: answer is missing or outside the options`);
    return;
  }

  const prompt = String(raw.prompt ?? raw.question ?? "").trim();
  const explanation = String(raw.explanation ?? raw.solution ?? "").trim();
  if (prompt.length < 12) {
    issues.push(`${where}: prompt is too short`);
    return;
  }
  if (explanation.length < 20) {
    issues.push(`${where}: explanation is too short`);
    return;
  }

  const promptKey = prompt.toLowerCase().replace(/\s+/g, " ");
  if (seenPrompts.has(promptKey)) {
    issues.push(`${where}: duplicate prompt`);
    return;
  }
  seenPrompts.add(promptKey);

  const prefix = prefixBySubject[subject];
  const given = String(raw.id ?? "").trim().toLowerCase().replace(/[^a-z0-9-]/g, "-");
  let id = /^[a-z]+-\d{3,6}$/.test(given) ? given : `${prefix}-${String(1000 + index).padStart(4, "0")}`;
  if (seenIds.has(id)) {
    let next = 1000 + index;
    while (seenIds.has(`${prefix}-${String(next).padStart(4, "0")}`)) next += 1;
    id = `${prefix}-${String(next).padStart(4, "0")}`;
  }
  if (seenIds.has(id)) {
    issues.push(`${where}: duplicate id ${id}`);
    return;
  }
  seenIds.add(id);

  const difficulty = String(raw.difficulty ?? "medium").trim().toLowerCase();
  normalized.push({
    id,
    subject,
    topic: String(raw.topic ?? raw.chapter ?? "General").trim() || "General",
    difficulty: ["easy", "medium", "hard"].includes(difficulty) ? difficulty : "medium",
    prompt,
    options,
    answer,
    explanation,
    xp: Math.max(10, Math.min(200, Number(raw.xp ?? 40) || 40)),
  });
});

if (issues.length) {
  console.error(`Rejected ${issues.length} row(s):`);
  for (const issue of issues.slice(0, 40)) console.error(`  - ${issue}`);
  if (issues.length > 40) console.error(`  ...and ${issues.length - 40} more`);
}
if (!normalized.length) process.exit(1);

const bySubject = normalized.reduce((acc, question) => {
  acc[question.subject] = (acc[question.subject] ?? 0) + 1;
  return acc;
}, {});
console.log(`Accepted ${normalized.length} question(s).`);
console.log(`By subject: ${JSON.stringify(bySubject)}`);
if (dryRun) {
  console.log("Dry run: nothing written.");
  process.exit(issues.length ? 2 : 0);
}

const outPath = resolve("src/lib/imported-seed.ts");
const content = `import type { Question } from "./types";

// Generated by \`npm run import:questions\` on ${new Date().toISOString()}.
// Source: ${JSON.stringify(source)}
// License: ${JSON.stringify(license)}
// Do not edit by hand.
export const importedQuestions: Question[] = ${JSON.stringify(normalized, null, 2)};

export const importedMeta = {
  source: ${JSON.stringify(source)},
  license: ${JSON.stringify(license)},
  importedAt: ${JSON.stringify(new Date().toISOString())},
  examSlugs: ${JSON.stringify(examSlugs)},
  status: ${JSON.stringify(status)},
};
`;
writeFileSync(outPath, content, "utf8");
console.log(`Wrote ${outPath}`);
if (issues.length) {
  console.log(`Skipped ${issues.length} invalid row(s). Fix the source file and re-run if needed.`);
}
