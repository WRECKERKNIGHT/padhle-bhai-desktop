const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const envPath = path.join(root, ".env.local");
const env = Object.fromEntries(
  fs
    .readFileSync(envPath, "utf8")
    .replace(/^\uFEFF/, "")
    .split(/\r?\n/)
    .filter((line) => line.includes("=") && !line.trim().startsWith("#"))
    .map((line) => {
      const at = line.indexOf("=");
      return [line.slice(0, at).trim(), line.slice(at + 1).trim().replace(/^["']|["']$/g, "")];
    }),
);

const apiKey = env.GEMINI_API_KEY;
if (!apiKey) {
  console.error("GEMINI_API_KEY missing in .env.local");
  process.exit(1);
}

const specsPath = path.join(__dirname, "study-chapter-specs.json");
const specs = JSON.parse(fs.readFileSync(specsPath, "utf8"));
const outDir = path.join(__dirname, "study-book-out");
const logPath = path.join(__dirname, "study-books-gemini.log");
fs.mkdirSync(outDir, { recursive: true });

const models = [
  process.env.GEMINI_MODEL || "gemini-3.5-flash-lite",
  "gemini-3.1-flash-lite",
].filter((model, index, list) => list.indexOf(model) === index);

const concurrency = Math.max(1, Number(process.env.STUDY_BOOK_CONCURRENCY ?? 2));
const maxAttempts = Math.max(1, Number(process.env.STUDY_BOOK_ATTEMPTS ?? 5));
const only = process.env.STUDY_BOOK_ONLY || "";
const force = process.env.STUDY_BOOK_FORCE === "1";

function log(message) {
  const line = `[${new Date().toISOString()}] ${message}`;
  console.log(line);
  fs.appendFileSync(logPath, `${line}\n`);
}

function safeName(key) {
  return key.replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function buildPrompt(spec) {
  const classText =
    spec.classes.length === 1
      ? `Class ${spec.classes[0]}`
      : `Classes ${spec.classes.join(", ")} (cover the common core and mention level differences where needed)`;
  const context = [...new Set(spec.contexts)].slice(0, 5).join("; ");
  const isLanguage = /english|general/i.test(spec.subject);
  const isSocial = /social science/i.test(spec.subject);
  return `You are writing one chapter of a high-quality Indian school study book.

Chapter: "${spec.chapter}"
Subject: ${spec.subject}
Level: ${classText}
Appears in: ${context || "Indian board and entrance exam syllabi"}

Return ONLY a valid JSON object, no markdown, no commentary, with exactly these keys:
{
  "definition": "one precise English definition a student can write in an exam",
  "hinglish": "3-5 sentences of simple, natural Hinglish explaining why this chapter matters and how to think about it",
  "topics": [
    {"title": "topic name", "english": "clear English explanation of the concept, 2-4 sentences", "hinglish": "the same idea in simple Hinglish, 2-3 sentences", "example": "one concrete example, numerical if possible"}
  ],
  "keyPoints": ["6-9 precise revision points"],
  "mistakes": ["4-6 common student mistakes, each with the correction"],
  "examples": [
    {"question": "one exam-style question", "steps": ["step 1", "step 2", "step 3"], "answer": "final answer with unit or conclusion"}
  ],
  "shortNotes": ["8-12 ultra-short one-line revision notes"],
  "formulas": [
    {"expression": "formula or key relation", "meaning": "what it says in plain English", "variables": ["symbol = meaning and unit", "symbol = meaning and unit"], "useWhen": "condition or situation"}
  ],
  "visualCues": ["2-4 things a student should draw or label in a diagram"],
  "references": ["1-3 real NCERT/SCERT textbook chapters or standard references, no URLs"]
}

Rules:
- Produce at least 5 topics, 6 keyPoints, 4 mistakes, 2 worked examples, 8 shortNotes, 2 formulas and 2 visualCues. Never return an empty array.
- For English, use the formulas array for key literary devices or answer frames (expression = device/frame name, meaning = when to use it, variables = what to include).
- Use only well-established, NCERT-level facts. Do not invent dates, names, constants, or experimental results. If unsure, give the method instead of a fake fact.
- Write for an Indian student preparing for board exams and competitive exams.
- Hinglish must be Roman-script Hindi mixed naturally with English, not pure Hindi and not cringe.
- Cover the whole chapter, not just one subtopic. Give 5-7 topics.
- For Mathematics and Physics, include at least 3 formulas with variables and units, and at least 2 worked examples.
- For Chemistry, include reactions/conditions where relevant and at least 2 examples.
- For Biology, include exact terms, processes and labelled-diagram cues.
- For Social Science, use cause-event-consequence and source-based answer language.
- For English, treat this as a literature/unit study guide: themes, characters, devices, answer frames, and quoted evidence only when certain. Do not reproduce long copyrighted text.
- For General/aptitude subjects, give methods, shortcuts and worked examples.
- Keep JSON valid: no trailing commas, no markdown fences.
${isLanguage ? "- Avoid long quotations; paraphrase and teach the answer structure." : ""}
${isSocial ? "- Keep political and historical claims factual and neutral." : ""}
- Aim for roughly 1000-1500 words total.`;
}

const stringArray = { type: "array", items: { type: "string" } };
const responseSchema = {
  type: "object",
  properties: {
    definition: { type: "string" },
    hinglish: { type: "string" },
    topics: {
      type: "array",
      items: {
        type: "object",
        properties: {
          title: { type: "string" },
          english: { type: "string" },
          hinglish: { type: "string" },
          example: { type: "string" },
        },
        required: ["title", "english", "hinglish"],
      },
    },
    keyPoints: stringArray,
    mistakes: stringArray,
    examples: {
      type: "array",
      items: {
        type: "object",
        properties: {
          question: { type: "string" },
          steps: stringArray,
          answer: { type: "string" },
        },
        required: ["question", "steps", "answer"],
      },
    },
    shortNotes: stringArray,
    formulas: {
      type: "array",
      items: {
        type: "object",
        properties: {
          expression: { type: "string" },
          meaning: { type: "string" },
          variables: stringArray,
          useWhen: { type: "string" },
        },
        required: ["expression", "meaning", "variables"],
      },
    },
    visualCues: stringArray,
    references: stringArray,
  },
  required: [
    "definition",
    "hinglish",
    "topics",
    "keyPoints",
    "mistakes",
    "examples",
    "shortNotes",
    "formulas",
    "visualCues",
    "references",
  ],
};

function parseContent(text) {
  if (!text || typeof text !== "string") return null;
  const cleaned = text.replace(/^```(?:json)?/i, "").replace(/```$/i, "").trim();
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start < 0 || end <= start) return null;
  try {
    return JSON.parse(cleaned.slice(start, end + 1));
  } catch {
    return null;
  }
}

function asString(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function validate(data) {
  if (!data || typeof data !== "object") return "not an object";
  if (!asString(data.definition)) return "definition";
  if (!asString(data.hinglish)) return "hinglish";
  if (!Array.isArray(data.topics) || data.topics.length < 4) return "topics";
  for (const topic of data.topics) {
    if (!asString(topic?.title) || !asString(topic?.english) || !asString(topic?.hinglish)) return "topic fields";
  }
  if (!Array.isArray(data.keyPoints) || data.keyPoints.length < 5) return "keyPoints";
  if (!Array.isArray(data.mistakes) || data.mistakes.length < 3) return "mistakes";
  if (!Array.isArray(data.examples) || data.examples.length < 2) return "examples";
  for (const example of data.examples) {
    if (!asString(example?.question) || !Array.isArray(example?.steps) || example.steps.length < 2 || !asString(example?.answer)) {
      return "example fields";
    }
  }
  if (!Array.isArray(data.shortNotes) || data.shortNotes.length < 6) return "shortNotes";
  if (!Array.isArray(data.formulas) || data.formulas.length < 2) return "formulas";
  for (const formula of data.formulas) {
    if (!asString(formula?.expression) || !asString(formula?.meaning) || !Array.isArray(formula?.variables) || formula.variables.length < 1) {
      return "formula fields";
    }
  }
  if (!Array.isArray(data.visualCues) || data.visualCues.length < 1) return "visualCues";
  if (!Array.isArray(data.references) || data.references.length < 1) return "references";
  return null;
}

function normalize(data) {
  return {
    definition: data.definition.trim(),
    hinglish: data.hinglish.trim(),
    topics: data.topics.map((topic) => ({
      title: String(topic.title).trim(),
      english: String(topic.english).trim(),
      hinglish: String(topic.hinglish).trim(),
      example: asString(topic.example) ? String(topic.example).trim() : "",
    })),
    keyPoints: data.keyPoints.map(String),
    mistakes: data.mistakes.map(String),
    examples: data.examples.map((example) => ({
      question: String(example.question).trim(),
      steps: example.steps.map(String),
      answer: String(example.answer).trim(),
    })),
    shortNotes: data.shortNotes.map(String),
    formulas: data.formulas.map((formula) => ({
      expression: String(formula.expression).trim(),
      meaning: String(formula.meaning).trim(),
      variables: formula.variables.map(String),
      useWhen: asString(formula.useWhen) ? String(formula.useWhen).trim() : "",
    })),
    visualCues: data.visualCues.map(String),
    references: data.references.map(String),
  };
}

async function callModel(model, spec) {
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify({
        systemInstruction: {
          parts: [
            {
              text: "You are an expert Indian school and competitive-exam teacher. You return only valid JSON. You never invent facts.",
            },
          ],
        },
        contents: [{ role: "user", parts: [{ text: buildPrompt(spec) }] }],
        generationConfig: {
          temperature: 0.35,
          maxOutputTokens: 8192,
          responseMimeType: "application/json",
          responseSchema,
        },
      }),
    },
  );
  const text = await response.text();
  if (!response.ok) {
    const error = new Error(`${response.status} ${text.slice(0, 300)}`);
    error.status = response.status;
    throw error;
  }
  const payload = JSON.parse(text);
  const block = payload?.promptFeedback?.blockReason;
  if (block) throw new Error(`blocked: ${block}`);
  const candidate = payload?.candidates?.[0];
  const content = (candidate?.content?.parts ?? []).map((part) => part.text ?? "").join("");
  const finish = candidate?.finishReason;
  if (finish === "MAX_TOKENS") throw new Error("truncated: MAX_TOKENS");
  return { data: parseContent(content), usage: payload?.usageMetadata, finish };
}

async function generate(spec) {
  const file = path.join(outDir, `${safeName(spec.key)}.json`);
  if (!force && fs.existsSync(file)) {
    log(`skip ${spec.key}`);
    return { skipped: true };
  }
  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    const model = models[(attempt - 1) % models.length];
    try {
      log(`start ${spec.key} attempt ${attempt} model ${model}`);
      const { data, usage, finish } = await callModel(model, spec);
      const problem = validate(data);
      if (problem) {
        const counts = data
          ? `topics=${data.topics?.length ?? 0} keyPoints=${data.keyPoints?.length ?? 0} mistakes=${data.mistakes?.length ?? 0} examples=${data.examples?.length ?? 0} shortNotes=${data.shortNotes?.length ?? 0} formulas=${data.formulas?.length ?? 0}`
          : "no data";
        throw new Error(`invalid: ${problem} (${counts})`);
      }
      const normalized = normalize(data);
      fs.writeFileSync(file, JSON.stringify({ spec, data: normalized }, null, 2), "utf8");
      log(`done ${spec.key} tokens ${usage?.totalTokenCount ?? "?"} finish ${finish ?? "?"}`);
      return { ok: true };
    } catch (error) {
      const status = error.status ? ` status=${error.status}` : "";
      log(`fail ${spec.key} attempt ${attempt}${status}: ${String(error.message).slice(0, 400)}`);
      if (error.status === 429) {
        const wait = Math.min(90000, 15000 * attempt);
        log(`rate limited; waiting ${Math.round(wait / 1000)}s`);
        await new Promise((resolve) => setTimeout(resolve, wait));
      } else {
        await new Promise((resolve) => setTimeout(resolve, Math.min(30000, attempt * 4000)));
      }
    }
  }
  log(`giveup ${spec.key}`);
  return { failed: true };
}

async function worker(queue, results) {
  while (queue.length) {
    const spec = queue.shift();
    const result = await generate(spec);
    results.push({ key: spec.key, ...result });
  }
}

(async () => {
  const queue = only ? specs.filter((spec) => spec.key === only) : [...specs];
  if (!queue.length) {
    log(`no specs matched ${only || "(all)"}`);
    process.exit(1);
  }
  const results = [];
  log(`run start chapters=${queue.length} concurrency=${concurrency} force=${force} models=${models.join(",")}`);
  await Promise.all(Array.from({ length: concurrency }, () => worker(queue, results)));
  const done = results.filter((item) => item.ok || item.skipped).length;
  const failed = results.filter((item) => item.failed).length;
  log(`run end done=${done} failed=${failed}`);
  process.exit(failed ? 2 : 0);
})();
