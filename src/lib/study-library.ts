import { examPattern, exams } from "./content";
import { syllabusForExam, syllabusSubjects, type SyllabusChapter } from "./syllabus";
import type { Difficulty } from "./types";

export type StudyClass = 9 | 10 | 11 | 12;

export type BoardAccent = "lime" | "tangerine" | "butter" | "ocean";

export type BoardKind = "national" | "state";
export type StudySourceKind = BoardKind | "exam";

export type StudyBoard = {
  id: string;
  name: string;
  short: string;
  region: string;
  kind: StudySourceKind;
  examSlug?: string;
  classes: StudyClass[];
  accent: BoardAccent;
  line: string;
  paperLine: string;
  official: string;
  sourceLabel: string;
};

export type ChapterVisual =
  | "book"
  | "circuit"
  | "prism"
  | "flask"
  | "parabola"
  | "triangle"
  | "orbit"
  | "axes"
  | "dna"
  | "cell"
  | "map"
  | "dice";

export type StudyChapter = {
  id: string;
  name: string;
  subject: string;
  topics: string[];
  visual: ChapterVisual;
};

export type PaperPatternSection = {
  name: string;
  count: number;
  marks: number;
  line: string;
};

export type PaperPattern = {
  label: string;
  durationMinutes: number;
  theoryMarks: number;
  internalMarks: number;
  sections: PaperPatternSection[];
  difficulty: Record<Difficulty, number>;
  note: string;
  confidence: "calibrated";
};

export type SubjectMeta = {
  label: string;
  line: string;
  accent: BoardAccent;
  visual: ChapterVisual;
};

export const studyClassLevels: StudyClass[] = [9, 10, 11, 12];

export const boards: StudyBoard[] = [
  {
    id: "cbse",
    name: "Central Board of Secondary Education",
    short: "CBSE",
    region: "All India",
    kind: "national",
    classes: [9, 10, 11, 12],
    accent: "lime",
    line: "Competency-first papers, case studies, internal assessment.",
    paperLine: "80 theory + 20 internal in 9–10 · 70–80 theory in 11–12",
    official: "https://cbse.gov.in",
    sourceLabel: "CBSE sample papers and curriculum",
  },
  {
    id: "cisce",
    name: "Council for the Indian School Certificate Examinations",
    short: "CISCE",
    region: "All India",
    kind: "national",
    classes: [9, 10, 11, 12],
    accent: "tangerine",
    line: "ICSE and ISC desks with a strong language and application mix.",
    paperLine: "Theory plus internal/practical · 3 hour papers",
    official: "https://cisce.org",
    sourceLabel: "CISCE specimen papers",
  },
  {
    id: "maharashtra",
    name: "Maharashtra State Board",
    short: "Maharashtra",
    region: "Maharashtra",
    kind: "state",
    classes: [9, 10, 11, 12],
    accent: "lime",
    line: "Objective, short answer and long answer sections with board-style writing.",
    paperLine: "80 theory + 20 internal in 9–10 · 80 + practical in 11–12",
    official: "https://mahahsscboard.in",
    sourceLabel: "MSBSHSE curriculum and model papers",
  },
  {
    id: "up",
    name: "Uttar Pradesh Madhyamik Shiksha Parishad",
    short: "UP Board",
    region: "Uttar Pradesh",
    kind: "state",
    classes: [9, 10, 11, 12],
    accent: "tangerine",
    line: "Direct definitions, structured long answers and high-weight revision.",
    paperLine: "80 theory + 20 internal · 3 hours",
    official: "https://upmsp.edu.in",
    sourceLabel: "UPMSP model papers",
  },
  {
    id: "bihar",
    name: "Bihar School Examination Board",
    short: "Bihar",
    region: "Bihar",
    kind: "state",
    classes: [9, 10, 11, 12],
    accent: "butter",
    line: "Objective-heavy starters, then short and long board answers.",
    paperLine: "80 theory + 20 internal · 3 hours",
    official: "https://biharboardonline.bihar.gov.in",
    sourceLabel: "BSEB model papers",
  },
  {
    id: "west-bengal",
    name: "West Bengal Board of Secondary Education",
    short: "West Bengal",
    region: "West Bengal",
    kind: "state",
    classes: [9, 10, 11, 12],
    accent: "lime",
    line: "Concept explanation, short notes and application questions.",
    paperLine: "80 theory + 20 internal · 3 hours",
    official: "https://wbbse.wb.gov.in",
    sourceLabel: "WBBSE and WBCHSE syllabi",
  },
  {
    id: "tamil-nadu",
    name: "Tamil Nadu State Board",
    short: "Tamil Nadu",
    region: "Tamil Nadu",
    kind: "state",
    classes: [9, 10, 11, 12],
    accent: "tangerine",
    line: "Textbook-anchored answers, diagrams and stepwise numericals.",
    paperLine: "80 theory + 20 internal · 3 hours",
    official: "https://dge.tn.gov.in",
    sourceLabel: "TN SCERT syllabus and model papers",
  },
  {
    id: "karnataka",
    name: "Karnataka School Examination and Assessment Board",
    short: "Karnataka",
    region: "Karnataka",
    kind: "state",
    classes: [9, 10, 11, 12],
    accent: "lime",
    line: "Knowledge, understanding and application questions in a fixed blueprint.",
    paperLine: "80 theory + 20 internal · 3 hours",
    official: "https://kseab.karnataka.gov.in",
    sourceLabel: "KSEAB model papers",
  },
  {
    id: "kerala",
    name: "Kerala Board of Public Examinations",
    short: "Kerala",
    region: "Kerala",
    kind: "state",
    classes: [9, 10, 11, 12],
    accent: "butter",
    line: "Application-first papers with clear step marking and practical links.",
    paperLine: "80 theory + 20 internal · 3 hours",
    official: "https://keralapareekshabhavan.in",
    sourceLabel: "Kerala model papers",
  },
  {
    id: "gujarat",
    name: "Gujarat Secondary and Higher Secondary Education Board",
    short: "Gujarat",
    region: "Gujarat",
    kind: "state",
    classes: [9, 10, 11, 12],
    accent: "lime",
    line: "Objective sections plus structured descriptive answers.",
    paperLine: "80 theory + 20 internal · 3 hours",
    official: "https://gseb.org",
    sourceLabel: "GSEB model papers",
  },
  {
    id: "rajasthan",
    name: "Rajasthan Board of Secondary Education",
    short: "Rajasthan",
    region: "Rajasthan",
    kind: "state",
    classes: [9, 10, 11, 12],
    accent: "tangerine",
    line: "Definition, difference and long-answer practice with board wording.",
    paperLine: "80 theory + 20 internal · 3 hours",
    official: "https://rajeduboard.rajasthan.gov.in",
    sourceLabel: "RBSE model papers",
  },
  {
    id: "madhya-pradesh",
    name: "Madhya Pradesh Board of Secondary Education",
    short: "Madhya Pradesh",
    region: "Madhya Pradesh",
    kind: "state",
    classes: [9, 10, 11, 12],
    accent: "butter",
    line: "High-weight long answers plus objective recall at the start.",
    paperLine: "80 theory + 20 internal · 3 hours",
    official: "https://mpbse.nic.in",
    sourceLabel: "MPBSE model papers",
  },
  {
    id: "andhra-pradesh",
    name: "Board of Intermediate Education Andhra Pradesh",
    short: "Andhra Pradesh",
    region: "Andhra Pradesh",
    kind: "state",
    classes: [9, 10, 11, 12],
    accent: "lime",
    line: "Textbook-led answers, numerical steps and practical observations.",
    paperLine: "80 theory + 20 internal · 3 hours",
    official: "https://bie.ap.gov.in",
    sourceLabel: "BIEAP model papers",
  },
  {
    id: "telangana",
    name: "Telangana Board of Intermediate Education",
    short: "Telangana",
    region: "Telangana",
    kind: "state",
    classes: [9, 10, 11, 12],
    accent: "tangerine",
    line: "Short answer, long answer and application with clear marking.",
    paperLine: "80 theory + 20 internal · 3 hours",
    official: "https://tgbie.cgg.gov.in",
    sourceLabel: "TSBIE model papers",
  },
  {
    id: "punjab",
    name: "Punjab School Education Board",
    short: "Punjab",
    region: "Punjab",
    kind: "state",
    classes: [9, 10, 11, 12],
    accent: "butter",
    line: "Textbook definitions, structured answers and revision-heavy papers.",
    paperLine: "80 theory + 20 internal · 3 hours",
    official: "https://pseb.ac.in",
    sourceLabel: "PSEB model papers",
  },
  {
    id: "haryana",
    name: "Board of School Education Haryana",
    short: "Haryana",
    region: "Haryana",
    kind: "state",
    classes: [9, 10, 11, 12],
    accent: "lime",
    line: "Objective recall plus short and long answers from the prescribed text.",
    paperLine: "80 theory + 20 internal · 3 hours",
    official: "https://bseh.org.in",
    sourceLabel: "BSEH model papers",
  },
  {
    id: "odisha",
    name: "Board of Secondary Education Odisha",
    short: "Odisha",
    region: "Odisha",
    kind: "state",
    classes: [9, 10, 11, 12],
    accent: "tangerine",
    line: "Concept questions, diagrams and long answers with clear steps.",
    paperLine: "80 theory + 20 internal · 3 hours",
    official: "https://bseodisha.ac.in",
    sourceLabel: "BSE Odisha model papers",
  },
  {
    id: "assam",
    name: "Assam State Board",
    short: "Assam",
    region: "Assam",
    kind: "state",
    classes: [9, 10, 11, 12],
    accent: "butter",
    line: "SEBA and AHSEC patterns with textbook-led explanations.",
    paperLine: "80 theory + 20 internal · 3 hours",
    official: "https://ahsec.assam.gov.in",
    sourceLabel: "SEBA and AHSEC model papers",
  },
  {
    id: "jharkhand",
    name: "Jharkhand Academic Council",
    short: "Jharkhand",
    region: "Jharkhand",
    kind: "state",
    classes: [9, 10, 11, 12],
    accent: "lime",
    line: "Objective and descriptive sections built around the state syllabus.",
    paperLine: "80 theory + 20 internal · 3 hours",
    official: "https://jac.jharkhand.gov.in",
    sourceLabel: "JAC model papers",
  },
  {
    id: "chhattisgarh",
    name: "Chhattisgarh Board of Secondary Education",
    short: "Chhattisgarh",
    region: "Chhattisgarh",
    kind: "state",
    classes: [9, 10, 11, 12],
    accent: "tangerine",
    line: "Clear definition, difference and long-answer practice.",
    paperLine: "80 theory + 20 internal · 3 hours",
    official: "https://cgbse.nic.in",
    sourceLabel: "CGBSE model papers",
  },
  {
    id: "uttarakhand",
    name: "Uttarakhand Board of School Education",
    short: "Uttarakhand",
    region: "Uttarakhand",
    kind: "state",
    classes: [9, 10, 11, 12],
    accent: "butter",
    line: "Board-style writing with objective recall and structured answers.",
    paperLine: "80 theory + 20 internal · 3 hours",
    official: "https://ubse.uk.gov.in",
    sourceLabel: "UBSE model papers",
  },
  {
    id: "goa",
    name: "Goa Board of Secondary and Higher Secondary Education",
    short: "Goa",
    region: "Goa",
    kind: "state",
    classes: [9, 10, 11, 12],
    accent: "lime",
    line: "Textbook explanations, application questions and practical work.",
    paperLine: "80 theory + 20 internal · 3 hours",
    official: "https://gbshse.gov.in",
    sourceLabel: "GBSHSE model papers",
  },
];

const examAccents: BoardAccent[] = ["lime", "tangerine", "butter", "ocean"];

export const examSources: StudyBoard[] = exams.map((exam, index) => {
  const pattern = patternForExam(exam.slug);
  const spec = examPattern(exam.slug);
  return {
    id: `exam-${exam.slug}`,
    name: exam.name,
    short: exam.short,
    region: "Entrance exam",
    kind: "exam",
    examSlug: exam.slug,
    classes: [11, 12],
    accent: examAccents[index % examAccents.length],
    line: exam.blurb,
    paperLine: `${pattern.durationMinutes} min · ${pattern.sections.length} sections`,
    official: spec.sources[0]?.url ?? "https://nta.ac.in",
    sourceLabel: spec.sources[0]?.label ?? "Official exam source",
  };
});

export const studySources: StudyBoard[] = [...boards, ...examSources];

export const subjectMeta: Record<string, SubjectMeta> = {
  Science: {
    label: "Science",
    line: "Physics, chemistry and biology in one board paper.",
    accent: "lime",
    visual: "flask",
  },
  Mathematics: {
    label: "Mathematics",
    line: "Steps, diagrams and clean final statements.",
    accent: "tangerine",
    visual: "parabola",
  },
  Physics: {
    label: "Physics",
    line: "Relations, units and labelled diagrams.",
    accent: "lime",
    visual: "circuit",
  },
  Chemistry: {
    label: "Chemistry",
    line: "Reactions, structures and conditions.",
    accent: "tangerine",
    visual: "flask",
  },
  Biology: {
    label: "Biology",
    line: "Processes, diagrams and exact terms.",
    accent: "butter",
    visual: "cell",
  },
  "Social Science": {
    label: "Social Science",
    line: "Sources, maps and cause-effect answers.",
    accent: "ocean",
    visual: "map",
  },
  English: {
    label: "English",
    line: "Reading, writing and literature with evidence.",
    accent: "butter",
    visual: "book",
  },
  "General Test": {
    label: "General Test",
    line: "Aptitude, reasoning and current-affairs accuracy.",
    accent: "ocean",
    visual: "dice",
  },
  General: {
    label: "General",
    line: "Aptitude, reasoning, language and current affairs.",
    accent: "ocean",
    visual: "dice",
  },
  "General Ability": {
    label: "General Ability",
    line: "English, GK, current events and science basics.",
    accent: "ocean",
    visual: "map",
  },
  "Logical Reasoning": {
    label: "Logical Reasoning",
    line: "Patterns, sequences and clean elimination.",
    accent: "butter",
    visual: "dice",
  },
};

const classNineChapters: Record<string, string[]> = {
  Science: [
    "Matter in Our Surroundings",
    "Is Matter Around Us Pure",
    "Atoms & Molecules",
    "Structure of the Atom",
    "The Fundamental Unit of Life",
    "Tissues",
    "Motion",
    "Force & Laws of Motion",
    "Gravitation",
    "Work & Energy",
    "Sound",
    "Improvement in Food Resources",
    "Why Do We Fall Ill",
    "Natural Resources",
    "Diversity in Living Organisms",
  ],
  Mathematics: [
    "Number Systems",
    "Polynomials",
    "Coordinate Geometry",
    "Linear Equations in Two Variables",
    "Introduction to Euclid's Geometry",
    "Lines & Angles",
    "Triangles",
    "Quadrilaterals",
    "Areas of Parallelograms & Triangles",
    "Circles",
    "Constructions",
    "Heron's Formula",
    "Surface Areas & Volumes",
    "Statistics",
    "Probability",
  ],
  "Social Science": [
    "The French Revolution",
    "Socialism in Europe & the Russian Revolution",
    "Nazism & the Rise of Hitler",
    "Forest Society & Colonialism",
    "Pastoralists in the Modern World",
    "India: Size & Location",
    "Physical Features of India",
    "Drainage",
    "Climate",
    "Natural Vegetation & Wildlife",
    "Population",
    "What is Democracy? Why Democracy?",
    "Constitutional Design",
    "Electoral Politics",
    "Working of Institutions",
    "Democratic Rights",
    "The Story of Village Palampur",
    "People as Resource",
    "Poverty as a Challenge",
    "Food Security in India",
  ],
  English: ["Beehive: Prose", "Beehive: Poetry", "Moments", "Grammar", "Writing Skills", "Reading Comprehension"],
};

const classTenEnglish = [
  "First Flight: Prose",
  "First Flight: Poetry",
  "Footprints Without Feet",
  "Grammar",
  "Writing Skills",
  "Reading Comprehension",
];

const seniorEnglish: Record<StudyClass, string[]> = {
  9: [],
  10: [],
  11: ["Reading Comprehension", "Writing Skills", "Grammar", "Hornbill: Prose", "Hornbill: Poetry", "Snapshots"],
  12: ["Reading Comprehension", "Writing Skills", "Grammar", "Flamingo: Prose", "Flamingo: Poetry", "Vistas"],
};

const chapterNamesFor = (klass: StudyClass, subject: string): string[] => {
  if (klass === 9) return classNineChapters[subject] ?? [];
  if (klass === 10) {
    if (subject === "English") return classTenEnglish;
    return syllabusForExam("cbse-10")
      .filter((chapter) => chapter.subject === subject)
      .map((chapter) => chapter.name);
  }
  if (subject === "English") return seniorEnglish[klass];
  return syllabusForExam(klass === 11 ? "cbse-11" : "cbse-12")
    .filter((chapter) => chapter.subject === subject)
    .map((chapter) => chapter.name);
};

const visualRules: { pattern: RegExp; visual: ChapterVisual }[] = [
  { pattern: /electric|current|magnet|circuit|semiconductor/i, visual: "circuit" },
  { pattern: /light|optics|ray|wave|sound|oscillat/i, visual: "prism" },
  { pattern: /chemical|acid|base|metal|carbon|periodic|bond|redox|solution|equilibri|kinetic/i, visual: "flask" },
  { pattern: /quadratic|polynomial|function|graph|derivative|limit|integral|series/i, visual: "parabola" },
  { pattern: /trigon|triangle|heron/i, visual: "triangle" },
  { pattern: /circle|conic|orbit|gravitation|rotational/i, visual: "orbit" },
  { pattern: /vector|line|coordinate|three dimensional|euclid/i, visual: "axes" },
  { pattern: /genetic|heredity|evolution|dna|molecular/i, visual: "dna" },
  { pattern: /cell|tissue|life|plant|human|digest|respir|reproduc|control|physiology/i, visual: "cell" },
  { pattern: /nationalism|resources|federalism|political|economy|development|globalisation|democracy|map/i, visual: "map" },
  { pattern: /probability|statistics|permutation|combination/i, visual: "dice" },
];

export function visualForChapter(name: string): ChapterVisual {
  return visualRules.find((rule) => rule.pattern.test(name))?.visual ?? "book";
}

export function boardById(id: string | null | undefined): StudyBoard {
  return boards.find((board) => board.id === id) ?? boards[0];
}

export function sourceById(id: string | null | undefined): StudyBoard {
  return studySources.find((source) => source.id === id) ?? boards[0];
}

export function isExamSource(id: string | null | undefined) {
  return examSources.some((source) => source.id === id);
}

export function sourceExamSlug(source: StudyBoard) {
  return source.kind === "exam" ? source.examSlug ?? source.id.replace(/^exam-/, "") : null;
}

export function classLabel(klass: StudyClass) {
  return `Class ${klass}`;
}

export function subjectsForClass(klass: StudyClass) {
  return klass <= 10
    ? ["Science", "Mathematics", "Social Science", "English"]
    : ["Physics", "Chemistry", "Mathematics", "Biology", "English"];
}

export function subjectsForSource(sourceId: string, klass: StudyClass) {
  const source = sourceById(sourceId);
  if (source.kind === "exam" && source.examSlug) return syllabusSubjects(source.examSlug);
  return subjectsForClass(klass);
}

export function chaptersForBoard(boardId: string, klass: StudyClass, subject: string): StudyChapter[] {
  const board = boardById(boardId);
  const names = chapterNamesFor(klass, subject);
  return names.map((name) => ({
    id: `${board.id}-${klass}-${subject.toLowerCase().replaceAll(/[^a-z]+/g, "-")}-${name
      .toLowerCase()
      .replaceAll(/[^a-z0-9]+/g, "-")}`,
    name,
    subject,
    topics: [name],
    visual: visualForChapter(name),
  }));
}

export function chaptersForExam(examSlug: string, subject: string): StudyChapter[] {
  return syllabusForExam(examSlug)
    .filter((chapter) => chapter.subject === subject)
    .map((chapter) => ({
      id: `exam-${examSlug}-${subject.toLowerCase().replaceAll(/[^a-z]+/g, "-")}-${chapter.name
        .toLowerCase()
        .replaceAll(/[^a-z0-9]+/g, "-")}`,
      name: chapter.name,
      subject,
      topics: chapter.topics.length ? chapter.topics : [chapter.name],
      visual: visualForChapter(chapter.name),
    }));
}

export function chaptersForSource(sourceId: string, klass: StudyClass, subject: string): StudyChapter[] {
  const source = sourceById(sourceId);
  if (source.kind === "exam" && source.examSlug) return chaptersForExam(source.examSlug, subject);
  return chaptersForBoard(sourceId, klass, subject);
}

export function studyStatusKey(boardId: string, klass: StudyClass, subject: string, chapter: string) {
  return `study::${boardId}::${klass}::${subject}::${chapter}`;
}

export function patternForBoard(boardId: string, klass: StudyClass): PaperPattern {
  const board = boardById(boardId);
  const senior = klass >= 11;
  const theoryMarks = board.kind === "national" && senior ? 70 : 80;
  const internalMarks = senior ? 100 - theoryMarks : 20;
  const longAnswerMarks = theoryMarks - 50;
  return {
    label: `${board.short} ${classLabel(klass)} paper map`,
    durationMinutes: 180,
    theoryMarks,
    internalMarks,
    sections: [
      {
        name: "Objective + very short",
        count: 10,
        marks: 12,
        line: "Definitions, one-step numericals, one-line source answers.",
      },
      {
        name: "Short answer",
        count: 10,
        marks: 30,
        line: "Two-step reasoning, labelled diagrams and direct application.",
      },
      {
        name: "Long answer",
        count: 5,
        marks: longAnswerMarks,
        line: "Structured explanations with a final statement and units.",
      },
      {
        name: "Case / practical",
        count: 2,
        marks: 8,
        line: "Data, experiment, map, extract or multi-part context.",
      },
    ],
    difficulty: { easy: 30, medium: 50, hard: 20 },
    note: "This is a revision pattern map, not an official board paper. Cross-check the current model paper before exam day.",
    confidence: "calibrated",
  };
}

export function patternForExam(examSlug: string): PaperPattern {
  const spec = examPattern(examSlug);
  const exam = exams.find((item) => item.slug === examSlug);
  const score = spec.marking.correct > 0 ? spec.marking.correct : 1;
  const sections = spec.sections.map((section) => ({
    name: section.name,
    count: section.questions,
    marks: section.questions * score,
    line: section.detail,
  }));
  return {
    label: `${exam?.short ?? examSlug} exam paper map`,
    durationMinutes: spec.durationMinutes,
    theoryMarks: sections.reduce((sum, section) => sum + section.marks, 0),
    internalMarks: 0,
    sections,
    difficulty: spec.difficultyMix,
    note: `Calibrated revision map, not an official exam paper. ${spec.difficultyBasis}`,
    confidence: "calibrated",
  };
}

export function patternForSource(sourceId: string, klass: StudyClass): PaperPattern {
  const source = sourceById(sourceId);
  if (source.kind === "exam" && source.examSlug) return patternForExam(source.examSlug);
  return patternForBoard(sourceId, klass);
}

export function formulaSheetLabel(subject: string) {
  return ["Science", "Physics", "Chemistry", "Mathematics"].includes(subject) ? "Formula sheet" : "Recall sheet";
}

export function chapterKey(subject: string, chapter: string) {
  return `${subject.toLowerCase()}::${chapter.toLowerCase()}`;
}

export function subjectFromSyllabusChapter(chapter: SyllabusChapter) {
  return chapter.subject;
}

export function totalChaptersForSource(sourceId: string, klass: StudyClass) {
  return subjectsForSource(sourceId, klass).reduce(
    (sum, subject) => sum + chaptersForSource(sourceId, klass, subject).length,
    0,
  );
}

export function totalChapters(boardId: string, klass: StudyClass) {
  return totalChaptersForSource(boardId, klass);
}
