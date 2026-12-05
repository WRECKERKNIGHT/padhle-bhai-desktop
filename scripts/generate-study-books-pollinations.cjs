const fs = require("fs");
const path = require("path");

const specs = JSON.parse(fs.readFileSync(path.join(__dirname, "study-chapter-specs.json"), "utf8"));
const outDir = path.join(__dirname, "study-book-out");
const logPath = path.join(__dirname, "study-books-pollinations.log");
fs.mkdirSync(outDir, { recursive: true });

const batchSize = Number(process.env.STUDY_BOOK_BATCH ?? 4);
const delayMs = Number(process.env.STUDY_BOOK_DELAY ?? 50000);

function log(message) {
  const line = `[${new Date().toISOString()}] ${message}`;
  console.log(line);
  fs.appendFileSync(logPath, `${line}\n`);
}

function safeName(key) {
  return key.replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function fileFor(spec) {
  return path.join(outDir, `${safeName(spec.key)}.json`);
}

function asString(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function stringList(value) {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => {
      if (typeof item === "string") return item;
      if (item && typeof item === "object") {
        const parts = [item.mistake, item.correction, item.text, item.note].filter(asString);
        if (parts.length) return parts.join(" ");
        try {
          return JSON.stringify(item);
        } catch {
          return "";
        }
      }
      return String(item ?? "");
    })
    .filter((item) => item.trim().length > 0);
}

function variableList(value) {
  if (Array.isArray(value)) return stringList(value);
  if (asString(value)) {
    return value
      .split(/[;,]\s*/)
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
}

function normalize(data) {
  return {
    definition: String(data.definition).trim(),
    hinglish: String(data.hinglish).trim(),
    topics: (data.topics ?? []).map((topic) => ({
      title: String(topic?.title ?? "").trim(),
      english: String(topic?.english ?? "").trim(),
      hinglish: String(topic?.hinglish ?? "").trim(),
      example: asString(topic?.example) ? String(topic.example).trim() : "",
    })),
    keyPoints: stringList(data.keyPoints),
    mistakes: stringList(data.mistakes),
    examples: (data.examples ?? []).map((example) => ({
      question: String(example?.question ?? "").trim(),
      steps: stringList(example?.steps),
      answer: String(example?.answer ?? "").trim(),
    })),
    shortNotes: stringList(data.shortNotes),
    formulas: (data.formulas ?? []).map((formula) => ({
      expression: String(formula?.expression ?? "").trim(),
      meaning: String(formula?.meaning ?? "").trim(),
      variables: variableList(formula?.variables),
      useWhen: asString(formula?.useWhen) ? String(formula.useWhen).trim() : "",
    })),
    visualCues: stringList(data.visualCues),
    references: stringList(data.references),
  };
}

function validate(data) {
  if (!data || typeof data !== "object") return "not an object";
  if (!asString(data.definition)) return "definition";
  if (!asString(data.hinglish)) return "hinglish";
  if (!Array.isArray(data.topics) || data.topics.length < 3) return "topics";
  for (const topic of data.topics) {
    if (!asString(topic?.title) || !asString(topic?.english) || !asString(topic?.hinglish)) return "topic fields";
  }
  if (!Array.isArray(data.keyPoints) || data.keyPoints.length < 4) return "keyPoints";
  if (!Array.isArray(data.mistakes) || data.mistakes.length < 3) return "mistakes";
  if (!Array.isArray(data.examples) || data.examples.length < 1) return "examples";
  for (const example of data.examples) {
    if (!asString(example?.question) || !Array.isArray(example?.steps) || example.steps.length < 2 || !asString(example?.answer)) {
      return "example fields";
    }
  }
  if (!Array.isArray(data.shortNotes) || data.shortNotes.length < 5) return "shortNotes";
  if (!Array.isArray(data.formulas) || data.formulas.length < 2) return "formulas";
  for (const formula of data.formulas) {
    if (!asString(formula?.expression) || !asString(formula?.meaning) || variableList(formula?.variables).length < 2) {
      return "formula fields";
    }
  }
  if (!Array.isArray(data.visualCues) || data.visualCues.length < 1) return "visualCues";
  if (!Array.isArray(data.references) || data.references.length < 1) return "references";
  return null;
}

function buildPrompt(batch) {
  const chapters = batch.map((spec, index) => {
    const classes = spec.classes.length === 1 ? `Class ${spec.classes[0]}` : `Classes ${spec.classes.join(", ")}`;
    return `${index + 1}. ${spec.subject} ${classes} — "${spec.chapter}"`;
  });
  return `You are writing high-quality Indian school study-book chapters.

Create ONE valid JSON object with key "chapters" (an array). Each item must match one chapter below:
${chapters.join("\n")}

Each chapter object must have exactly these keys:
{
  "chapter": "the exact chapter name",
  "definition": "one precise English definition a student can write in an exam",
  "hinglish": "3-5 sentences of simple, natural Hinglish explaining the chapter",
  "topics": [ {"title": "topic", "english": "2-4 sentence English explanation", "hinglish": "2-3 sentence Hinglish explanation", "example": "one concrete example"} ],
  "keyPoints": ["6-8 precise revision points"],
  "mistakes": ["4-6 common mistakes, each with the correction"],
  "examples": [ {"question": "exam-style question", "steps": ["step 1", "step 2"], "answer": "final answer"} ],
  "shortNotes": ["8-10 one-line revision notes"],
  "formulas": [ {"expression": "formula or key relation", "meaning": "plain English meaning", "variables": ["symbol = meaning and unit"], "useWhen": "condition"} ],
  "visualCues": ["2-3 diagram or labelling cues"],
  "references": ["1-2 real NCERT/SCERT textbook chapters, no URLs"]
}

Return at least 3 topics, 6 key points, 4 mistakes, 2 examples (except language chapters may use 1), 8 short notes, 3 formulas (for non-maths/science use key relations or frameworks), 2 visual cues, 1 reference per chapter. Cover the whole chapter. Use only well-established NCERT-level facts; do not invent facts. Hinglish must be Roman-script Hindi mixed with English. No markdown. No commentary outside the JSON.`;
}

async function callPollinations(batch) {
  const body = {
    model: "openai",
    messages: [
      { role: "system", content: "You are an expert Indian school and competitive-exam teacher. Return only valid JSON. Never invent facts." },
      { role: "user", content: buildPrompt(batch) },
    ],
    max_tokens: 9000,
  };
  const response = await fetch("https://text.pollinations.ai/", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const text = await response.text();
  if (!response.ok) throw new Error(`${response.status} ${text.slice(0, 300)}`);
  const cleaned = text.replace(/^```(?:json)?/i, "").replace(/```$/i, "").trim();
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start < 0 || end <= start) throw new Error(`no json: ${cleaned.slice(0, 200)}`);
  return JSON.parse(cleaned.slice(start, end + 1));
}

function matchChapter(batch, item) {
  const name = String(item?.chapter ?? "").toLowerCase().trim();
  if (!name) return undefined;
  return (
    batch.find((spec) => spec.chapter.toLowerCase().trim() === name) ??
    batch.find((spec) => name.includes(spec.chapter.toLowerCase()) || spec.chapter.toLowerCase().includes(name))
  );
}

async function run() {
  const missing = () => specs.filter((spec) => !fs.existsSync(fileFor(spec)));
  let round = 0;
  while (missing().length && round < 120) {
    round += 1;
    const batch = missing().slice(0, batchSize);
    log(`round ${round} batch ${batch.map((item) => item.key).join(" | ")}`);
    try {
      const payload = await callPollinations(batch);
      const items = Array.isArray(payload.chapters) ? payload.chapters : [];
      let saved = 0;
      for (const spec of batch) {
        const item = items.find((entry) => matchChapter([spec], entry) === spec);
        if (!item) {
          log(`miss ${spec.key}`);
          continue;
        }
        const data = normalize(item);
        const problem = validate(data);
        if (problem) {
          log(`invalid ${spec.key}: ${problem}`);
          continue;
        }
        fs.writeFileSync(fileFor(spec), JSON.stringify({ spec, data }, null, 2));
        saved += 1;
        log(`saved ${spec.key}`);
      }
      log(`round ${round} saved=${saved}/${batch.length}`);
    } catch (error) {
      log(`round ${round} error: ${String(error.message).slice(0, 400)}`);
    }
    await new Promise((resolve) => setTimeout(resolve, delayMs));
  }
  log(`finished remaining=${missing().length}`);
}

run();
