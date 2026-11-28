import { examBySlug, syllabusForExam } from "./data";
import type { PlanBlock, PlanDay, PlanKind, Planner, Profile } from "./types";

export const dayLabels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const dayIndexFromText = (text: string) => {
  const value = text.toLowerCase();
  const names: Record<string, number> = {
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
  return Object.entries(names).find(([name]) => new RegExp(`\\b${name}\\b`).test(value))?.[1] ?? null;
};

const id = () => (typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`);

export function daysLeft(targetDate: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(targetDate)) return null;
  const [year, month, day] = targetDate.split("-").map(Number);
  const target = new Date(year, month - 1, day);
  const today = new Date();
  const startOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  return Math.max(0, Math.round((target.getTime() - startOfToday.getTime()) / 86_400_000));
}

const paceFor = (level: string, left: number | null) => {
  if (left !== null && left <= 14) return "crash";
  if (left !== null && left <= 45) return "sprint";
  const value = level.toLowerCase();
  if (/mock/.test(value)) return "mock";
  if (/revision|revise/.test(value)) return "revision";
  if (/just starting|beginner|scratch|zero/.test(value)) return "foundation";
  return "build";
};

type Weights = Partial<Record<PlanKind, number>>;

const normalSequence = (pace: string, wantsLecture: boolean, wantsMock: boolean, wantsPyq: boolean): Weights => {
  if (pace === "mock" || wantsMock) return { lecture: 0.15, practice: 0.2, pyq: 0.25, mock: 0.3, notes: 0.1 };
  if (pace === "revision") return { revision: 0.35, pyq: 0.3, practice: 0.25, notes: 0.1 };
  if (pace === "sprint") return { pyq: wantsPyq ? 0.35 : 0, practice: 0.25, revision: 0.25, mock: 0.15, notes: 0.1 };
  if (pace === "crash") return { pyq: wantsPyq ? 0.4 : 0, revision: 0.3, practice: 0.2, rest: 0.1 };
  if (pace === "foundation" || wantsLecture) return { lecture: 0.3, notes: 0.2, practice: 0.3, pyq: wantsPyq ? 0.2 : 0 };
  return { practice: 0.3, lecture: 0.2, pyq: wantsPyq ? 0.3 : 0, revision: 0.2 };
};

const lightSequence = (wantsPyq: boolean): Weights => ({
  revision: 0.4,
  practice: 0.3,
  pyq: wantsPyq ? 0.2 : 0,
  rest: 0.1,
});

const mockSequence = (): Weights => ({
  mock: 0.45,
  notes: 0.2,
  practice: 0.2,
  revision: 0.15,
});

const titleFor = (kind: PlanKind, subject: string, chapter: string, examName: string) => {
  const cleanChapter = chapter.includes(" · ") ? chapter.split(" · ")[1] : chapter;
  switch (kind) {
    case "lecture":
      return `Watch lecture · ${cleanChapter}`;
    case "notes":
      return `Make short notes · ${cleanChapter}`;
    case "practice":
      return `Practice set · ${cleanChapter}`;
    case "pyq":
      return `PYQ-style set · ${cleanChapter}`;
    case "revision":
      return `Revise recall map · ${cleanChapter}`;
    case "mock":
      return `Timed mock · ${examName}`;
    case "focus":
      return `Focus block · ${subject}`;
    case "rest":
      return "Reset break · stretch and breathe";
  }
};

const makeBlocks = (weights: Weights, totalMinutes: number, chapters: string[], subjects: string[], examName: string, startIndex: number): PlanBlock[] => {
  const entries = Object.entries(weights).filter((entry): entry is [PlanKind, number] => Boolean(entry[1]));
  if (!entries.length) return [];
  const minutes = entries.map(([, weight]) => Math.max(8, Math.round(totalMinutes * weight)));
  let difference = totalMinutes - minutes.reduce((sum, value) => sum + value, 0);
  while (difference !== 0) {
    const index = difference > 0 ? minutes.length - 1 : minutes.findIndex((value) => value > 8);
    if (index < 0) break;
    minutes[index] += difference > 0 ? 1 : -1;
    difference += difference > 0 ? -1 : 1;
  }
  return entries.map(([kind], index) => {
    const chapter = chapters[(startIndex + index) % chapters.length] ?? subjects[0] ?? "Core concepts";
    const subject = subjects[(startIndex + index) % subjects.length] ?? "General";
    return {
      id: id(),
      kind,
      title: titleFor(kind, subject, chapter, examName),
      minutes: minutes[index],
      subject,
      chapter,
      done: false,
      note: kind === "pyq" ? "Original PYQ-style practice · not actual previous-year papers." : undefined,
    };
  });
};

const restDay = (label: string): PlanDay => ({
  id: id(),
  label,
  blocks: [
    {
      id: id(),
      kind: "rest",
      title: "Recovery day · light revision only",
      minutes: 20,
      subject: "All subjects",
      chapter: "Recall map",
      done: false,
    },
  ],
});

export function buildPlan(profile: Profile, instruction = ""): Planner {
  const text = `${instruction} ${profile.intent ?? ""}`.trim().toLowerCase();
  const exam = examBySlug(profile.exam);
  const subjects = exam.subjects.filter((subject) => subject !== "English");
  const weak = profile.weakSubjects.filter((subject) => subjects.includes(subject));
  const chapters = syllabusForExam(profile.exam, weak);
  const left = daysLeft(profile.targetDate);
  const pace = paceFor(profile.level, left);
  const wantsLecture = /lecture|video|watch|class/.test(text) || /just starting|beginner|scratch|zero/.test(profile.level.toLowerCase());
  const wantsMock = /mock|full test|timed test/.test(text);
  const wantsPyq = !/no pyq|without pyq|skip pyq/.test(text);
  const lightDay = /light|less|easy|tired|rest/.test(text) ? dayIndexFromText(text) : null;
  const mockDay = wantsMock ? dayIndexFromText(text) : null;
  const sequence = normalSequence(pace, wantsLecture, wantsMock, wantsPyq);

  const days = dayLabels.map((label, index) => {
    if (index >= profile.daysPerWeek) return restDay(label);
    if (index === lightDay) {
      return {
        id: id(),
        label,
        blocks: makeBlocks(lightSequence(wantsPyq), Math.round(profile.minutesPerDay * 0.6), chapters, subjects, exam.name, index * 3),
      };
    }
    if (index === mockDay) {
      return {
        id: id(),
        label,
        blocks: makeBlocks(mockSequence(), profile.minutesPerDay, chapters, subjects, exam.name, index * 3),
      };
    }
    return {
      id: id(),
      label,
      blocks: makeBlocks(sequence, profile.minutesPerDay, chapters, subjects, exam.name, index * 3),
    };
  });

  return {
    exam: profile.exam,
    level: profile.level,
    targetDate: profile.targetDate,
    minutesPerDay: profile.minutesPerDay,
    daysPerWeek: profile.daysPerWeek,
    pace,
    intent: instruction.trim() || "Build a steady sequence: learn, practise, PYQ-style, revise.",
    weakSubjects: weak,
    days,
    createdAt: new Date().toISOString(),
  };
}

const replaceDay = (planner: Planner, dayIndex: number, blocks: PlanBlock[]): Planner => ({
  ...planner,
  days: planner.days.map((day, index) => (index === dayIndex ? { ...day, blocks } : day)),
});

export function lightenDay(planner: Planner, dayIndex: number): Planner {
  const exam = examBySlug(planner.exam);
  const subjects = exam.subjects.filter((subject) => subject !== "English");
  const chapters = syllabusForExam(planner.exam, planner.weakSubjects);
  return replaceDay(planner, dayIndex, makeBlocks(lightSequence(true), Math.round(planner.minutesPerDay * 0.6), chapters, subjects, exam.name, dayIndex * 3));
}

export function addMockDay(planner: Planner, dayIndex: number): Planner {
  const exam = examBySlug(planner.exam);
  const subjects = exam.subjects.filter((subject) => subject !== "English");
  const chapters = syllabusForExam(planner.exam, planner.weakSubjects);
  return replaceDay(planner, dayIndex, makeBlocks(mockSequence(), planner.minutesPerDay, chapters, subjects, exam.name, dayIndex * 3));
}

export function toggleBlock(planner: Planner, dayId: string, blockId: string): Planner {
  return {
    ...planner,
    days: planner.days.map((day) =>
      day.id === dayId
        ? { ...day, blocks: day.blocks.map((block) => (block.id === blockId ? { ...block, done: !block.done } : block)) }
        : day,
    ),
  };
}

export function plannerProgress(planner: Planner) {
  const blocks = planner.days.flatMap((day) => day.blocks);
  const done = blocks.filter((block) => block.done);
  return {
    done: done.length,
    total: blocks.length,
    minutesDone: done.reduce((sum, block) => sum + block.minutes, 0),
    minutesTotal: blocks.reduce((sum, block) => sum + block.minutes, 0),
    percent: blocks.length ? Math.round((done.length / blocks.length) * 100) : 0,
  };
}

export function nextBlock(planner: Planner): PlanBlock | null {
  for (const day of planner.days) {
    const pending = day.blocks.find((block) => !block.done && block.kind !== "rest");
    if (pending) return pending;
  }
  return null;
}
