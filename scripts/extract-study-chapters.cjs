const fs = require("fs");
const path = require("path");
const ts = require("typescript");

const root = path.resolve(__dirname, "..");
const src = path.join(root, "src");

require.extensions[".ts"] = (module, filename) => {
  const source = fs.readFileSync(filename, "utf8");
  const output = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
      esModuleInterop: true,
      jsx: ts.JsxEmit.ReactJSX,
    },
    fileName: filename,
  });
  module._compile(output.outputText, filename);
};

const originalResolve = require("module")._resolveFilename;
require("module")._resolveFilename = function resolve(request, parent, isMain, options) {
  if (request.startsWith("@/")) {
    return originalResolve.call(this, path.join(src, request.slice(2)), parent, isMain, options);
  }
  return originalResolve.call(this, request, parent, isMain, options);
};

const lib = require(path.join(src, "lib", "study-library.ts"));

const buckets = new Map();

function add(context) {
  const key = lib.chapterKey(context.subject, context.chapter);
  const existing = buckets.get(key);
  if (!existing) {
    buckets.set(key, {
      key,
      subject: context.subject,
      chapter: context.chapter,
      classes: new Set([context.klass]),
      contexts: [],
    });
  }
  const bucket = buckets.get(key);
  bucket.classes.add(context.klass);
  if (bucket.contexts.length < 6) bucket.contexts.push(`${context.source} Class ${context.klass}`);
}

for (const board of lib.boards) {
  for (const klass of board.classes) {
    for (const subject of lib.subjectsForSource(board.id, klass)) {
      for (const chapter of lib.chaptersForSource(board.id, klass, subject)) {
        add({ subject, chapter: chapter.name, klass, source: board.short });
      }
    }
  }
}

for (const source of lib.examSources) {
  for (const klass of source.classes) {
    for (const subject of lib.subjectsForSource(source.id, klass)) {
      for (const chapter of lib.chaptersForSource(source.id, klass, subject)) {
        add({ subject, chapter: chapter.name, klass, source: source.short });
      }
    }
  }
}

const specs = [...buckets.values()]
  .map((item) => ({
    key: item.key,
    subject: item.subject,
    chapter: item.chapter,
    classes: [...item.classes].sort((a, b) => a - b),
    contexts: item.contexts,
  }))
  .sort((a, b) => a.subject.localeCompare(b.subject) || a.chapter.localeCompare(b.chapter));

const output = path.join(__dirname, "study-chapter-specs.json");
fs.writeFileSync(output, JSON.stringify(specs, null, 2));
console.log(`Wrote ${specs.length} chapter specs to ${output}`);
const counts = specs.reduce((acc, spec) => {
  acc[spec.subject] = (acc[spec.subject] ?? 0) + 1;
  return acc;
}, {});
console.log(counts);
