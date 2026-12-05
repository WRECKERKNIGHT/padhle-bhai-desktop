import { examBySlug } from "./content";
import { syllabusForExam, syllabusKey, syllabusSubjects } from "./syllabus";
import type {
  ChapterStep,
  PlanBlock,
  PlanDay,
  Planner,
  PlannerPace,
  PlannerSetup,
  Profile,
  SyllabusStatus,
} from "./types";
import { weightageForExam } from "./weightage";

const dayLabels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

type PlannerOptions = {
  syllabus?: Record<string, SyllabusStatus>;
  instruction?: string;
  now?: Date;
};

export type PlanIntent = {
  level: string;
  wantsLecture: boolean;
  wantsPyq: boolean;
  wantsMock: boolean;
  wantsRevision: boolean;
  onlyPyq: boolean;
  noLecture: boolean;
  noMock: boolean;
  noRevision: boolean;
  lighter: boolean;
  heavier: boolean;
  lightDay: number | null;
  restDay: number | null;
  mockDay: number | null;
  minutesPerDay: number | null;
  daysPerWeek: number | null;
  studyWindow: string | null;
  subjectHints: string[];
  onlySubjects: string[];
};

const dayNumbers: Record<string, number> = {
  mon: 0,
  monday: 0,
  tue: 1,
  tues: 1,
  tuesday: 1,
  wed: 2,
  wednesday: 2,
  thu: 3,
  thurs: 3,
  thursday: 3,
  fri: 4,
  friday: 4,
  sat: 5,
  saturday: 5,
  sun: 6,
  sunday: 6,
};

const dayPattern = "monday|mon|tuesday|tues|tue|wednesday|wed|thursday|thurs|thu|friday|fri|saturday|sat|sunday|sun";

const dayNear = (text: string, keywords: string): number | null => {
  const before = text.match(new RegExp(`\\b(${dayPattern})\\b[^.!?]{0,24}(?:${keywords})`));
  const after = text.match(new RegExp(`(?:${keywords})[^.!?]{0,24}\\b(${dayPattern})\\b`));
  const matches = [
    before ? { day: dayNumbers[before[1]], length: before[0].length } : null,
    after ? { day: dayNumbers[after[1]], length: after[0].length } : null,
  ].filter((item): item is { day: number; length: number } => item !== null && item.day !== undefined);
  matches.sort((a, b) => a.length - b.length);
  return matches[0]?.day ?? null;
};

const subjectAliases: Record<string, string> = {
  phy: "Physics",
  physics: "Physics",
  chem: "Chemistry",
  chemistry: "Chemistry",
  maths: "Mathematics",
  math: "Mathematics",
  mathematics: "Mathematics",
  bio: "Biology",
  biology: "Biology",
  science: "Science",
  social: "Social Science",
  sst: "Social Science",
  english: "English",
  general: "General",
  "general ability": "General Ability",
};

const statusOrder: Record<PlannerPace, Record<SyllabusStatus, number>> = {
  foundation: { not_started: 0, learning: 1, revised: 2, confident: 3 },
  build: { learning: 0, not_started: 1, revised: 2, confident: 3 },
  sprint: { learning: 0, revised: 1, not_started: 2, confident: 3 },
  revision: { revised: 0, learning: 1, confident: 2, not_started: 3 },
  mock: { learning: 0, revised: 1, confident: 2, not_started: 3 },
  crash: { learning: 0, revised: 1, not_started: 2, confident: 3 },
};

const normalizeLevel = (value?: string) => {
  const text = (value ?? "").toLowerCase();
  if (/mock/.test(text)) return "Mock-test mode";
  if (/revision|revise/.test(text)) return "Revision mode";
  if (/some chapters|partially|half done/.test(text)) return "Some chapters done";
  if (/just starting|beginner|from zero|scratch/.test(text)) return "Just starting";
  return value?.trim() || "Some chapters done";
};

const statusOf = (value?: string): SyllabusStatus =>
  value === "learning" || value === "revised" || value === "confident" ? value : "not_started";

const dateStamp = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

const daysLeftFrom = (target: string, now: Date) => {
  if (!target || target === "Later") return null;
  const parts = target.split("-").map(Number);
  if (parts.length !== 3 || parts.some((part) => Number.isNaN(part))) return null;
  const targetDate = new Date(parts[0], parts[1] - 1, parts[2]);
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.max(0, Math.round((targetDate.getTime() - today.getTime()) / 86_400_000));
};

export function planPhase(daysLeft: number | null, level?: string): PlannerPace {
  if (daysLeft !== null && daysLeft <= 14) return "crash";
  const normalized = normalizeLevel(level);
  if (/mock/.test(normalized.toLowerCase())) return "mock";
  if (/revision|revise/.test(normalized.toLowerCase())) return "revision";
  if (daysLeft !== null && daysLeft <= 45) return "sprint";
  if (/just starting|beginner|from zero|scratch/.test(normalized.toLowerCase())) return "foundation";
  return "build";
}

const planIntent = (instruction: string, fallbackLevel: string): PlanIntent => {
  const text = instruction.trim().toLowerCase();
  const dayMatch = text.match(
    /\b(monday|mon|tuesday|tues|tue|wednesday|wed|thursday|thurs|thu|friday|fri|saturday|sat|sunday|sun)\b/,
  );
  const day = dayMatch ? dayNumbers[dayMatch[1]] ?? null : null;
  const noLecture =
    /\b(?:no|without|skip|bina|band)\s+(?:lecture|lectures|video|videos|class|classes)\b/.test(text) ||
    /\b(?:lecture|lectures|video|videos|class|classes)\s+(?:nahi|na|mat|skip|band|without|off)\b/.test(text);
  const noMock =
    /\b(?:no|without|skip|bina|band)\s+(?:mock|mocks|test|tests|paper|papers)\b/.test(text) ||
    /\b(?:mock|mocks|test|tests|paper|papers)\s+(?:nahi|na|mat|skip|band|without|off)\b/.test(text);
  const noRevision =
    /\b(?:no|without|skip|bina|band)\s+(?:revision|revise|revising|recap)\b/.test(text) ||
    /\b(?:revision|revise|revising|recap)\s+(?:nahi|na|mat|skip|band|without|off)\b/.test(text);
  const wantsLecture = !noLecture && /\blecture|video|watch|class\b/.test(text);
  const wantsPyq = /\bpyq|previous[- ]year|past[- ]year|question paper\b/.test(text);
  const onlyPyq = /\bonly\s+(?:pyqs?|previous[- ]year|past[- ]year|questions?)\b|\bpyq\s+only\b|\bsirf\s+pyq/.test(
    text,
  );
  const wantsMock = !noMock && /\bmock|full test|timed test|test paper|mock paper\b/.test(text);
  const wantsRevision = !noRevision && /\brevision|revise|recap|note\b/.test(text);
  const lighter = /\blight|halka|halki|halke|less|kam|reduce|chhota|easy|tired|burn|slow\b/.test(text);
  const lightDay = lighter
    ? dayNear(text, "light|halka|easy|kam|less|reduce|chhota|tired|burn|slow") ?? day
    : null;
  const restDay =
    dayNear(text, "off|rest|free|chhutti|holiday") ??
    (day !== null && /\boff\b|\brest\b|\bfree\b|chhutti|holiday/.test(text) ? day : null);
  const mockDay = wantsMock ? dayNear(text, "mock|full test|timed test|test paper|mock paper") ?? day : null;

  const minuteMatch = text.match(/(\d{1,3})\s*(?:min|mins|minute|minutes)\b/);
  const hourMatch = text.match(/(\d{1,2}(?:\.\d)?)\s*(?:hour|hours|hr|hrs|ghant[ae])\b/);
  const requestedMinutes = minuteMatch
    ? Number(minuteMatch[1])
    : hourMatch
      ? Math.round(Number(hourMatch[1]) * 60)
      : null;
  const minutesPerDay =
    requestedMinutes !== null && requestedMinutes >= 30 && requestedMinutes <= 360 ? requestedMinutes : null;

  const daysMatch = text.match(/\b([5-7])\s*(?:days?|din)\b/);
  const daysPerWeek = daysMatch ? Number(daysMatch[1]) : null;

  const studyWindow = /\bmorning|subah\b/.test(text)
    ? "Morning"
    : /\bafter school|school ke baad|shaam\b/.test(text)
      ? "After school"
      : /\bnight|raat\b/.test(text)
        ? "Night"
        : null;

  const subjectHints = Array.from(
    new Set(
      Object.entries(subjectAliases)
        .filter(([alias]) => new RegExp(`\\b${alias}\\b`).test(text))
        .map(([, subject]) => subject),
    ),
  ).filter((subject) => {
    if (subject === "Science" && /\bsocial science\b/.test(text)) return false;
    if (subject === "General" && /\bgeneral ability\b/.test(text)) return false;
    return true;
  });
  const onlySubjects = /\b(?:only|sirf|bas)\b/.test(text) ? subjectHints : [];

  let level = normalizeLevel(fallbackLevel);
  if (/just starting|beginner|from zero|scratch|shuru se/.test(text)) level = "Just starting";
  else if (/some chapters|partially|half done/.test(text)) level = "Some chapters done";
  else if (!noRevision && /revision|revise|already studied/.test(text)) level = "Revision mode";
  else if (!noMock && /mock[- ]test mode|full tests? only|test mode/.test(text)) level = "Mock-test mode";

  return {
    level,
    wantsLecture,
    wantsPyq,
    wantsMock,
    wantsRevision,
    onlyPyq,
    noLecture,
    noMock,
    noRevision,
    lighter,
    heavier: /\bharder|tough|more time|more hours|zyada time|serious|push|fast|increase\b/.test(text),
    lightDay: restDay === null ? lightDay : null,
    restDay,
    mockDay,
    minutesPerDay,
    daysPerWeek,
    studyWindow,
    subjectHints,
    onlySubjects,
  };
};

export function instructionBrief(instruction: string, fallbackLevel = "Some chapters done") {
  const intent = planIntent(instruction, fallbackLevel);
  const parts: string[] = [];
  if (intent.onlySubjects.length) parts.push(`only ${intent.onlySubjects.join(" + ")}`);
  else if (intent.subjectHints.length) parts.push(`prioritise ${intent.subjectHints.join(" + ")}`);
  if (intent.onlyPyq) parts.push("PYQ-only blocks");
  if (intent.minutesPerDay !== null) parts.push(`${intent.minutesPerDay} min/day`);
  if (intent.daysPerWeek !== null) parts.push(`${intent.daysPerWeek} study days`);
  if (intent.studyWindow) parts.push(`${intent.studyWindow.toLowerCase()} study`);
  if (intent.noLecture) parts.push("no lectures");
  if (intent.noMock) parts.push("no mocks/tests");
  if (intent.noRevision) parts.push("no revision blocks");
  if (intent.restDay !== null) parts.push(`${dayLabels[intent.restDay]} full rest`);
  else if (intent.lightDay !== null) parts.push(`${dayLabels[intent.lightDay]} lighter`);
  if (intent.mockDay !== null) parts.push(`${dayLabels[intent.mockDay]} mock day`);
  if (intent.lighter) parts.push("lighter load");
  if (intent.heavier) parts.push("heavier load");
  if (intent.wantsLecture) parts.push("include lectures");
  if (intent.wantsPyq) parts.push("include PYQs");
  return parts.length ? parts.join("; ") : "No extra constraints.";
}

const availableSubjects = (profile: Profile, setup: PlannerSetup) => {
  const all = syllabusSubjects(profile.exam);
  let allowed = all;
  if (profile.exam === "cbse-12" && profile.cbseStream) {
    const streamSubjects =
      profile.cbseStream === "PCM"
        ? ["Physics", "Chemistry", "Mathematics"]
        : profile.cbseStream === "PCB"
          ? ["Physics", "Chemistry", "Biology"]
          : ["Physics", "Chemistry", "Mathematics", "Biology"];
    allowed = all.filter((subject) => streamSubjects.includes(subject));
  }
  const valid = (subjects: string[]) => Array.from(new Set(subjects.filter((subject) => allowed.includes(subject))));
  const weak = valid(setup.weakSubjects);
  const strong = valid(setup.strongSubjects).filter((subject) => !weak.includes(subject));
  const weakPool = weak.length ? weak : allowed.slice(0, 1);
  const strongPool = strong.length ? strong : allowed.slice(-1).filter((subject) => !weakPool.includes(subject));
  const rest = allowed.filter((subject) => !weakPool.includes(subject) && !strongPool.includes(subject));
  return { allowed, weak: weakPool, strong: strongPool, rest };
};

const subjectPool = (profile: Profile, setup: PlannerSetup) => {
  const { weak, strong, rest, allowed } = availableSubjects(profile, setup);
  return { weak, strong, rest, rotation: Array.from(new Set([...weak, ...rest, ...strong])), allowed };
};

const mapSubjectHints = (hints: string[], allowed: string[]) =>
  Array.from(new Set(hints.filter((hint) => allowed.some((subject) => subject.toLowerCase() === hint.toLowerCase()))));

const withQuery = (path: string, subject?: string, chapter?: string) => {
  const params = new URLSearchParams();
  if (subject) params.set("subject", subject);
  if (chapter) params.set("chapter", chapter);
  const query = params.toString();
  return query ? `${path}?${query}` : path;
};

const hrefFor = (kind: PlanBlock["kind"], subject?: string, chapter?: string) => {
  switch (kind) {
    case "lecture":
      return withQuery("/app/lectures", subject, chapter);
    case "notes":
      return withQuery("/app/notes", subject, chapter);
    case "mock":
      return "/app/test/mock";
    case "focus":
      return "/app/focus";
    case "battle":
      return "/app/battle";
    case "learn":
    case "revise":
    case "practice":
      return withQuery("/app/practice", subject, chapter);
    default:
      return undefined;
  }
};

const block = (
  title: string,
  kind: PlanBlock["kind"],
  minutes: number,
  subject?: string,
  chapter?: string,
): PlanBlock => ({
  id: `${kind}-${Math.random().toString(36).slice(2, 8)}`,
  title,
  kind,
  minutes,
  subject,
  chapter,
  href: hrefFor(kind, subject, chapter),
  done: false,
});

const stageForStep = (status: SyllabusStatus, index: number, pace: PlannerPace, intent: PlanIntent): ChapterStep["stage"] => {
  if (intent.onlyPyq) return "pyq";
  if (pace === "mock") return index % 3 === 2 ? "mock" : "revision";
  if (pace === "crash") return "pyq";
  if (pace === "revision") return index % 4 === 3 ? "mock" : "pyq";
  if (intent.wantsPyq && index % 2 === 1) return "pyq";
  if (pace === "sprint") {
    return status === "not_started" && intent.wantsLecture && !intent.noLecture ? "lecture" : "pyq";
  }
  if (status === "revised" || status === "confident") return "revision";
  if (!intent.noLecture && (pace === "foundation" || intent.wantsLecture)) return "lecture";
  return "learn";
};

const reasonForStep = (stage: ChapterStep["stage"], status: SyllabusStatus, fallback: string) => {
  if (status === "confident") return "Already strong. Keep it warm without spending a full lecture block.";
  if (stage === "lecture") return "Fresh chapter: understand it once, then test it the same week.";
  if (stage === "pyq") return "Previous-year style questions turn concepts into exam recall.";
  if (stage === "mock") return "Timed paper practice exposes speed and accuracy gaps.";
  if (stage === "revision") return "Short revision stops a covered chapter from fading.";
  return fallback || "High-return chapter. Build it before the lighter ones.";
};

const stepId = (subject: string, chapter: string, index: number) =>
  `step-${index}-${subject.toLowerCase()}-${chapter.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`;

const buildRoadmap = (
  profile: Profile,
  setup: PlannerSetup,
  intent: PlanIntent,
  pace: PlannerPace,
  syllabus: Record<string, SyllabusStatus> | undefined,
  allowed: string[],
  daysLeft: number | null,
): ChapterStep[] => {
  const weights = weightageForExam(profile.exam);
  const { rotation } = subjectPool(profile, setup);
  const focus = mapSubjectHints(intent.onlySubjects.length ? intent.onlySubjects : intent.subjectHints, allowed);
  const ordered = Array.from(new Set([...focus, ...rotation.filter((subject) => allowed.includes(subject))]));
  const subjectRank = new Map(ordered.map((subject, index) => [subject, index]));
  const rows = syllabusForExam(profile.exam)
    .map((chapter, index) => {
      const status = statusOf(syllabus?.[syllabusKey(profile.exam, chapter.subject, chapter.name)]);
      const weight = weights.find(
        (row) => row.subject === chapter.subject && row.chapter.toLowerCase() === chapter.name.toLowerCase(),
      );
      return {
        chapter,
        index,
        status,
        weight,
        bucket: statusOrder[pace][status],
        rank: subjectRank.get(chapter.subject) ?? rotation.length,
      };
    })
    .filter((row) => allowed.includes(row.chapter.subject))
    .sort((a, b) => a.bucket - b.bucket || a.index - b.index);

  const limit = daysLeft !== null && daysLeft <= 14 ? 8 : daysLeft !== null && daysLeft <= 45 ? 12 : 14;
  const groups = new Map<string, typeof rows>();
  for (const row of rows) {
    const group = groups.get(row.chapter.subject);
    if (group) group.push(row);
    else groups.set(row.chapter.subject, [row]);
  }
  const order = ordered.filter((subject) => groups.has(subject));
  const subjectWeights = new Map(order.map((subject) => [subject, focus.includes(subject) ? 2 : 1]));
  const selected: typeof rows = [];
  let guard = 0;
  while (selected.length < limit && guard < 100) {
    guard += 1;
    let moved = false;
    for (const subject of order) {
      const group = groups.get(subject);
      if (!group) continue;
      const weight = subjectWeights.get(subject) ?? 1;
      for (let pick = 0; pick < weight && selected.length < limit && group.length; pick += 1) {
        selected.push(group.shift()!);
        moved = true;
      }
      if (selected.length >= limit) break;
    }
    if (!moved) break;
  }

  return selected.slice(0, limit).map((row, index) => {
    const stage = stageForStep(row.status, index, pace, intent);
    return {
      id: stepId(row.chapter.subject, row.chapter.name, index),
      subject: row.chapter.subject,
      chapter: row.chapter.name,
      order: index + 1,
      stage,
      minutes: row.weight?.avgMinutes ?? 40,
      reason: reasonForStep(stage, row.status, row.weight?.reason ?? ""),
      status: row.status,
    };
  });
};

const fitBlocks = (blocks: PlanBlock[], total: number) => {
  const sum = blocks.reduce((value, item) => value + item.minutes, 0);
  if (sum <= total || sum === 0) return blocks;
  const factor = total / sum;
  return blocks.map((item) => ({ ...item, minutes: Math.max(5, Math.round(item.minutes * factor)) }));
};

const fallbackStep = (roadmap: ChapterStep[], subject?: string): ChapterStep => {
  const found = subject ? roadmap.find((step) => step.subject === subject) : roadmap[0];
  if (found) return found;
  return {
    id: "step-fallback",
    subject: subject ?? "Physics",
    chapter: "next high-weight chapter",
    order: 1,
    stage: "learn",
    minutes: 40,
    reason: "Pick a chapter from your syllabus tracker.",
    status: "not_started",
  };
};

const dayBlocks = (
  index: number,
  setup: PlannerSetup,
  intent: PlanIntent,
  pace: PlannerPace,
  roadmap: ChapterStep[],
  mockDays: Set<number>,
  hintedSubjects: string[],
  onlySubjects: string[],
  subjectCycle: string[],
  baseMinutes: number,
): PlanDay => {
  if (index >= setup.daysPerWeek || index === intent.restDay) {
    return { id: `day-${index}`, label: dayLabels[index], blocks: [block("Recovery day. No guilt.", "rest", 0)] };
  }

  let total = baseMinutes;
  if (intent.minutesPerDay === null) {
    if (intent.lighter) total = Math.round(total * 0.75);
    if (intent.heavier) total = Math.round(total * 1.15);
  }
  if (intent.lightDay === index) total = Math.round(total * 0.6);
  total = Math.max(25, total);

  const cycle = subjectCycle.length ? subjectCycle : roadmap.map((step) => step.subject);
  const focusSubject = hintedSubjects.length ? hintedSubjects[index % hintedSubjects.length] : undefined;
  const focusStep = focusSubject ? fallbackStep(roadmap, focusSubject) : undefined;
  const primary =
    focusStep && index % 2 === 0
      ? focusStep
      : fallbackStep(roadmap, cycle[index % Math.max(cycle.length, 1)]);
  const secondary =
    focusStep && index % 2 === 1
      ? focusStep
      : fallbackStep(roadmap, cycle[(index + 1) % Math.max(cycle.length, 1)]);
  const focus = block("5-minute recall", "focus", Math.min(5, Math.max(3, Math.round(total * 0.05))), primary.subject, primary.chapter);

  if (!intent.onlyPyq && (mockDays.has(index) || pace === "mock") && !intent.noMock) {
    const reviewMinutes = Math.max(10, Math.round(total * 0.2));
    const mockMinutes = Math.max(20, Math.min(total - reviewMinutes - focus.minutes, pace === "crash" ? 60 : 80));
    return {
      id: `day-${index}`,
      label: dayLabels[index],
      blocks: fitBlocks(
        [
          focus,
          block("Timed mock", "mock", mockMinutes, primary.subject, primary.chapter),
          block("Mock review: 3 fixes", "notes", reviewMinutes, primary.subject, primary.chapter),
          block("Close the loop", "focus", 5),
        ],
        total,
      ),
    };
  }

  let blocks: PlanBlock[];
  if (intent.onlyPyq) {
    blocks = [
      focus,
      block(`PYQ drill: ${primary.chapter}`, "practice", Math.max(15, Math.round(total * 0.5)), primary.subject, primary.chapter),
      block(`PYQ drill: ${secondary.chapter}`, "practice", Math.max(12, Math.round(total * 0.3)), secondary.subject, secondary.chapter),
    ];
  } else if (!intent.noLecture && (pace === "foundation" || (intent.wantsLecture && pace !== "crash"))) {
    blocks = [
      focus,
      block(`Lecture: ${primary.chapter}`, "lecture", Math.max(15, Math.round(total * 0.4)), primary.subject, primary.chapter),
      block(`PYQ sprint: ${primary.chapter}`, "practice", Math.max(10, Math.round(total * 0.3)), primary.subject, primary.chapter),
      block("One-page note", "notes", Math.max(8, Math.round(total * 0.15)), primary.subject, primary.chapter),
    ];
  } else if (pace === "crash") {
    blocks = [
      focus,
      block(`PYQ drill: ${primary.chapter}`, "practice", Math.max(15, Math.round(total * 0.45)), primary.subject, primary.chapter),
      block(`Revise: ${secondary.chapter}`, "revise", Math.max(10, Math.round(total * 0.25)), secondary.subject, secondary.chapter),
      block("Mini mock: 10 questions", "mock", Math.max(10, Math.round(total * 0.2)), primary.subject, primary.chapter),
    ];
  } else if (pace === "revision") {
    blocks = [
      focus,
      block(`Revise: ${primary.chapter}`, "revise", Math.max(15, Math.round(total * 0.35)), primary.subject, primary.chapter),
      block(`PYQ: 5 questions — ${primary.chapter}`, "practice", Math.max(10, Math.round(total * 0.3)), primary.subject, primary.chapter),
      block(`Fix one error: ${secondary.chapter}`, "notes", Math.max(8, Math.round(total * 0.15)), secondary.subject, secondary.chapter),
    ];
  } else if (pace === "sprint") {
    blocks = [
      focus,
      block(`Concept refresh: ${primary.chapter}`, "learn", Math.max(10, Math.round(total * 0.25)), primary.subject, primary.chapter),
      block(`PYQ: 6 questions — ${primary.chapter}`, "practice", Math.max(15, Math.round(total * 0.35)), primary.subject, primary.chapter),
      block(`Revise: ${secondary.chapter}`, "revise", Math.max(10, Math.round(total * 0.25)), secondary.subject, secondary.chapter),
    ];
  } else {
    blocks = [
      focus,
      block(`Concept: ${primary.chapter}`, "learn", Math.max(10, Math.round(total * 0.3)), primary.subject, primary.chapter),
      block(`PYQ: 5 questions — ${primary.chapter}`, "practice", Math.max(10, Math.round(total * 0.25)), primary.subject, primary.chapter),
      block(`Revise: ${secondary.chapter}`, "revise", Math.max(8, Math.round(total * 0.2)), secondary.subject, secondary.chapter),
      !intent.noLecture && (setup.lectureHeavy || intent.wantsLecture)
        ? block(`Lecture: ${primary.chapter}`, "lecture", Math.max(10, Math.round(total * 0.15)), primary.subject, primary.chapter)
        : block("5-line note", "notes", Math.max(8, Math.round(total * 0.1)), primary.subject, primary.chapter),
    ];
  }

  if (intent.onlyPyq) {
    blocks = blocks.filter((item) => item.kind === "focus" || item.kind === "practice");
  }
  if (intent.noRevision) {
    blocks = blocks.map((item) =>
      item.kind === "revise"
        ? { ...item, kind: "practice", title: item.title.replace(/^Revise:/, "Practice:") }
        : item,
    );
  }
  if (intent.noLecture) blocks = blocks.filter((item) => item.kind !== "lecture");
  if (intent.noMock) blocks = blocks.filter((item) => item.kind !== "mock");
  if (onlySubjects.length) {
    blocks = blocks.filter((item) => !item.subject || onlySubjects.includes(item.subject));
  }

  if (!intent.noMock && intent.wantsMock && !blocks.some((item) => item.kind === "mock")) {
    blocks.push(block("Mini mock", "mock", 15, primary.subject, primary.chapter));
  }
  if (!intent.noRevision && intent.wantsRevision && !blocks.some((item) => item.kind === "revise" || item.kind === "notes")) {
    blocks.push(block(`Revise: ${primary.chapter}`, "revise", 10, primary.subject, primary.chapter));
  }

  return { id: `day-${index}`, label: dayLabels[index], blocks: fitBlocks(blocks, total) };
};

export function generatePlan(profile: Profile, setup: PlannerSetup, options: PlannerOptions = {}): Planner {
  const now = options.now ?? new Date();
  const exam = examBySlug(profile.exam);
  const fallbackLevel = setup.level ?? profile.level ?? "Some chapters done";
  const level = normalizeLevel(
    options.instruction ? planIntent(options.instruction, fallbackLevel).level : fallbackLevel,
  );
  const intent = planIntent(options.instruction ?? "", level);
  const focusHints = intent.onlySubjects.length ? intent.onlySubjects : intent.subjectHints;
  const effectiveSetup: PlannerSetup = {
    ...setup,
    minutesPerDay: intent.minutesPerDay ?? setup.minutesPerDay,
    daysPerWeek: intent.daysPerWeek ?? setup.daysPerWeek,
    studyWindow: intent.studyWindow ?? setup.studyWindow,
    weakSubjects: focusHints.length
      ? Array.from(new Set([...focusHints, ...setup.weakSubjects]))
      : setup.weakSubjects,
    strongSubjects: setup.strongSubjects.filter((subject) => !focusHints.includes(subject)),
    level,
  };

  const pool = subjectPool(profile, effectiveSetup);
  const onlySubjects = mapSubjectHints(intent.onlySubjects, pool.allowed);
  const allowed = onlySubjects.length ? onlySubjects : pool.allowed;
  const weak = pool.weak.filter((subject) => allowed.includes(subject));
  const strong = pool.strong.filter((subject) => allowed.includes(subject));
  const targetDate = exam?.date ?? (/^\d{4}$/.test(profile.attemptYear) ? `${profile.attemptYear}-05-01` : "Later");
  const daysLeft = daysLeftFrom(targetDate, now);
  const calculatedPace = planPhase(daysLeft, level);
  const pace = intent.noMock && calculatedPace === "mock" ? "revision" : calculatedPace;
  const roadmap = buildRoadmap(profile, effectiveSetup, intent, pace, options.syllabus, allowed, daysLeft);
  const activeMockDay = Math.min(
    Math.max(0, intent.mockDay ?? effectiveSetup.mockDay),
    Math.max(0, effectiveSetup.daysPerWeek - 1),
  );
  const mockDays = new Set<number>();
  if (!intent.noMock) {
    if (daysLeft !== null && daysLeft <= 14) {
      [1, 3, 5].forEach((day) => mockDays.add(day));
    } else if (daysLeft !== null && daysLeft <= 45) {
      [1, 4].forEach((day) => mockDays.add(day));
    } else {
      mockDays.add(activeMockDay);
    }
    if (intent.wantsMock) mockDays.add(activeMockDay);
  }

  const hintedSubjects = mapSubjectHints(intent.subjectHints, allowed);
  const subjectCycle = pool.rotation.filter((subject) => allowed.includes(subject));
  const baseMinutes = Math.max(30, effectiveSetup.minutesPerDay);
  const days = dayLabels.map((_, index) =>
    dayBlocks(
      index,
      effectiveSetup,
      intent,
      pace,
      roadmap,
      mockDays,
      hintedSubjects,
      onlySubjects,
      subjectCycle,
      baseMinutes,
    ),
  );

  return {
    exam: profile.exam,
    startDate: dateStamp(now),
    targetDate,
    minutesPerDay: effectiveSetup.minutesPerDay,
    daysPerWeek: effectiveSetup.daysPerWeek,
    weakSubjects: weak.length ? weak : allowed.slice(0, 1),
    strongSubjects: strong,
    studyWindow: effectiveSetup.studyWindow,
    lectureHeavy: !intent.noLecture && effectiveSetup.lectureHeavy,
    mockDay: activeMockDay,
    days,
    level,
    targetPercentile: profile.targetPercentile,
    daysLeft,
    pace,
    intent: options.instruction?.trim() ?? "",
    roadmap,
    source: "generated",
    updatedAt: now.toISOString(),
  };
}

const blockKey = (item: PlanBlock) => `${item.kind}|${item.title}|${item.subject ?? ""}|${item.chapter ?? ""}`;

export function preserveCompletedBlocks(next: Planner, previous: Planner | null): Planner {
  if (!previous) return next;
  const done = new Set(
    previous.days
      .flatMap((day) => day.blocks)
      .filter((item) => item.done)
      .map((item) => blockKey(item)),
  );
  return {
    ...next,
    days: next.days.map((day) => ({
      ...day,
      blocks: day.blocks.map((item) => (done.has(blockKey(item)) ? { ...item, done: true } : item)),
    })),
  };
}

export function todayPlanIndex(date = new Date()) {
  return (date.getDay() + 6) % 7;
}

export function planForToday(planner: Planner | null, date = new Date()) {
  if (!planner) return null;
  return planner.days[todayPlanIndex(date)] ?? planner.days[0] ?? null;
}

export function planMinutes(planner: Planner) {
  return planner.days.reduce((total, day) => total + day.blocks.reduce((sum, item) => sum + item.minutes, 0), 0);
}

export function planDone(planner: Planner) {
  const blocks = planner.days.flatMap((day) => day.blocks.filter((item) => item.kind !== "rest"));
  const done = blocks.filter((item) => item.done).length;
  return { done, total: blocks.length, percent: blocks.length ? Math.round((done / blocks.length) * 100) : 0 };
}

export function plannerSetupFrom(planner: Planner, level?: string): PlannerSetup {
  return {
    minutesPerDay: planner.minutesPerDay,
    daysPerWeek: planner.daysPerWeek,
    weakSubjects: planner.weakSubjects,
    strongSubjects: planner.strongSubjects,
    studyWindow: planner.studyWindow,
    lectureHeavy: planner.lectureHeavy,
    mockDay: planner.mockDay,
    level: level ?? planner.level,
  };
}

export function refreshPlannerDeadline(
  planner: Planner,
  profile: Profile,
  syllabus?: Record<string, SyllabusStatus>,
): Planner | null {
  const now = new Date();
  const daysLeft = daysLeftFrom(planner.targetDate, now);
  const pace = planPhase(daysLeft, profile.level ?? planner.level);
  if (planner.daysLeft === daysLeft && planner.pace === pace) return null;
  if (planner.pace === undefined || planner.daysLeft === undefined || planner.pace === pace) {
    return { ...planner, daysLeft, pace, updatedAt: now.toISOString() };
  }
  const next = generatePlan(profile, plannerSetupFrom(planner, profile.level ?? planner.level), {
    syllabus,
    instruction: planner.intent,
    now,
  });
  return preserveCompletedBlocks(next, planner);
}

const clone = (planner: Planner): Planner => JSON.parse(JSON.stringify(planner)) as Planner;

export function fixPlan(
  planner: Planner,
  instruction: string,
  profile?: Profile,
  syllabus?: Record<string, SyllabusStatus>,
): Planner {
  const now = new Date();
  const intent = planIntent(instruction, profile?.level ?? planner.level ?? "Some chapters done");
  const baseProfile: Profile = profile ?? {
    name: "Bhai",
    klass: "",
    exam: planner.exam,
    attemptYear: /^\d{4}$/.test(planner.targetDate.slice(0, 4)) ? planner.targetDate.slice(0, 4) : "Later",
    targetPercentile: planner.targetPercentile,
    level: intent.level,
    petName: "Bhai",
    petColor: "lime",
  };
  const setup = plannerSetupFrom(planner, intent.level);
  if (intent.mockDay !== null) setup.mockDay = intent.mockDay;
  const { allowed } = availableSubjects(baseProfile, setup);
  const hinted = mapSubjectHints(intent.subjectHints, allowed);
  if (hinted.length) setup.weakSubjects = Array.from(new Set([...setup.weakSubjects, ...hinted]));

  const next = generatePlan({ ...baseProfile, level: intent.level }, setup, { syllabus, instruction, now });
  const tweaked = { ...next, source: "ai" as const, updatedAt: now.toISOString() };
  return preserveCompletedBlocks(tweaked, clone(planner));
}

const plannerSubjects = (planner: Planner) =>
  new Set(
    [
      ...planner.days.flatMap((day) => day.blocks.map((item) => item.subject)),
      ...(planner.roadmap ?? []).map((step) => step.subject),
    ].filter((subject): subject is string => Boolean(subject)),
  );

const focusMinutes = (planner: Planner, subjects: string[]) =>
  planner.days
    .flatMap((day) => day.blocks)
    .filter((item) => item.subject && subjects.includes(item.subject))
    .reduce((total, item) => total + item.minutes, 0);

export function enforceInstruction(
  candidate: Planner,
  fallback: Planner,
  instruction: string,
  profile?: Profile,
): Planner {
  const intent = planIntent(
    instruction,
    profile?.level ?? candidate.level ?? fallback.level ?? "Some chapters done",
  );
  if (candidate.days.length !== 7) return fallback;

  const blocks = candidate.days.flatMap((day) => day.blocks);
  if (intent.noLecture && blocks.some((item) => item.kind === "lecture")) return fallback;
  if (intent.noMock && blocks.some((item) => item.kind === "mock")) return fallback;
  if (intent.noRevision && blocks.some((item) => item.kind === "revise")) return fallback;
  if (
    intent.onlyPyq &&
    blocks.some((item) => item.kind !== "focus" && item.kind !== "practice" && item.kind !== "rest")
  ) {
    return fallback;
  }
  if (intent.daysPerWeek !== null && candidate.daysPerWeek !== intent.daysPerWeek) return fallback;
  if (
    intent.minutesPerDay !== null &&
    Math.abs(candidate.minutesPerDay - intent.minutesPerDay) > Math.max(15, intent.minutesPerDay * 0.15)
  ) {
    return fallback;
  }

  const validSubjects = plannerSubjects(fallback);
  const focus = intent.subjectHints.filter((subject) => validSubjects.has(subject));
  const only = intent.onlySubjects.filter((subject) => validSubjects.has(subject));
  const subjects = plannerSubjects(candidate);
  if (only.length) {
    if ([...subjects].some((subject) => !only.includes(subject))) return fallback;
    if (!only.every((subject) => subjects.has(subject))) return fallback;
  }
  if (focus.length) {
    if (!focus.every((subject) => subjects.has(subject))) return fallback;
    if (focusMinutes(candidate, focus) < focusMinutes(fallback, focus) * 0.8) return fallback;
  }

  if (intent.restDay !== null) {
    const day = candidate.days[intent.restDay];
    if (!day || day.blocks.length !== 1 || day.blocks[0]?.kind !== "rest") return fallback;
  }
  if (intent.lightDay !== null) {
    const day = candidate.days[intent.lightDay];
    const minutes = day?.blocks.reduce((total, item) => total + item.minutes, 0) ?? 0;
    if (!day || minutes > Math.max(25, candidate.minutesPerDay * 0.8)) return fallback;
  }
  if (intent.wantsMock && intent.mockDay !== null) {
    const day = candidate.days[intent.mockDay];
    if (!day?.blocks.some((item) => item.kind === "mock")) return fallback;
  }

  return candidate;
}
