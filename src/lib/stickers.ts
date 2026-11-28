import type { LectureFocusSession } from "./types";

export const stickerDefs = [
  {
    id: "first-question",
    label: "Pehla Kadam",
    note: "Answer your first question.",
    art: "book",
    tone: "lime",
  },
  {
    id: "streak-3",
    label: "Teen Din",
    note: "Hold a 3-day streak.",
    art: "flame",
    tone: "lime",
  },
  {
    id: "streak-7",
    label: "Hafte Ka Hero",
    note: "Hold a 7-day streak.",
    art: "trophy",
    tone: "butter",
  },
  {
    id: "fixer",
    label: "Vault Cleaner",
    note: "Fix one mistake.",
    art: "broom",
    tone: "lime",
  },
  {
    id: "fix-ten",
    label: "Mistake Mechanic",
    note: "Fix ten mistakes.",
    art: "wrench",
    tone: "tangerine",
  },
  {
    id: "ten-questions",
    label: "Chai Break",
    note: "Answer ten questions.",
    art: "chai",
    tone: "butter",
  },
  {
    id: "hundred",
    label: "Sau Sawaal",
    note: "Answer one hundred questions.",
    art: "hundred",
    tone: "lime",
  },
  {
    id: "mock",
    label: "Mock Survivor",
    note: "Finish a timed mock.",
    art: "clock",
    tone: "tangerine",
  },
  {
    id: "squad",
    label: "Squad Member",
    note: "Start a squad.",
    art: "squad",
    tone: "lime",
  },
  {
    id: "night-owl",
    label: "3AM Club",
    note: "Study past 11 pm or before 5 am.",
    art: "moon",
    tone: "butter",
  },
  {
    id: "focus-25",
    label: "Deep Focus",
    note: "Finish a 25-minute focus session.",
    art: "clock",
    tone: "lime",
  },
  {
    id: "note-taker",
    label: "Kaagaz Nahi",
    note: "Write your first note.",
    art: "book",
    tone: "butter",
  },
  {
    id: "planner",
    label: "Plan Bhi Hai",
    note: "Build your first study plan.",
    art: "brain",
    tone: "tangerine",
  },
  {
    id: "lecture",
    label: "Class Bunk Nahi",
    note: "Mark a lecture as watched.",
    art: "phone",
    tone: "lime",
  },
  {
    id: "lecture-lock",
    label: "45 Ka Sultan",
    note: "Finish a 45-minute lecture lock.",
    art: "clock",
    tone: "tangerine",
  },
  {
    id: "break-quiz",
    label: "Break Brain",
    note: "Get a break-quiz question right.",
    art: "brain",
    tone: "butter",
  },
] as const;

export type StickerId = (typeof stickerDefs)[number]["id"];
export type StickerArt = (typeof stickerDefs)[number]["art"];

export type StickerStats = {
  answered: number;
  streak: number;
  mistakesFixed: number;
  mockResults: readonly unknown[];
  squad: unknown | null;
  stickers: readonly StickerId[];
  focusSessions?: readonly unknown[];
  notes?: readonly unknown[];
  planner?: unknown | null;
  lectures?: readonly unknown[];
  lectureFocusSessions?: readonly LectureFocusSession[];
};

type StickerRule = {
  id: StickerId;
  test: (stats: StickerStats) => boolean;
};

export const stickerRules: StickerRule[] = [
  { id: "first-question", test: (stats) => stats.answered >= 1 },
  { id: "streak-3", test: (stats) => stats.streak >= 3 },
  { id: "streak-7", test: (stats) => stats.streak >= 7 },
  { id: "fixer", test: (stats) => stats.mistakesFixed >= 1 },
  { id: "fix-ten", test: (stats) => stats.mistakesFixed >= 10 },
  { id: "ten-questions", test: (stats) => stats.answered >= 10 },
  { id: "hundred", test: (stats) => stats.answered >= 100 },
  { id: "mock", test: (stats) => stats.mockResults.length >= 1 },
  { id: "squad", test: (stats) => stats.squad !== null },
  {
    id: "night-owl",
    test: (stats) => {
      if (stats.answered < 1) return false;
      const hour = new Date().getHours();
      return hour < 5 || hour >= 23;
    },
  },
  { id: "focus-25", test: (stats) => (stats.focusSessions?.length ?? 0) >= 1 },
  { id: "note-taker", test: (stats) => (stats.notes?.length ?? 0) >= 1 },
  { id: "planner", test: (stats) => stats.planner !== null && stats.planner !== undefined },
  { id: "lecture", test: (stats) => (stats.lectures?.length ?? 0) >= 1 },
  {
    id: "lecture-lock",
    test: (stats) => (stats.lectureFocusSessions ?? []).some((session) => session.focusMinutes >= 45 && session.completed),
  },
  {
    id: "break-quiz",
    test: (stats) => (stats.lectureFocusSessions ?? []).some((session) => session.quizCorrect > 0),
  },
];

export const stickerById = new Map(stickerDefs.map((sticker) => [sticker.id, sticker]));

export function stickerProgress(stats: StickerStats) {
  const unlocked = new Set(stats.stickers);
  const earned = stickerDefs.filter((sticker) => unlocked.has(sticker.id) || stickerRules.find((rule) => rule.id === sticker.id)?.test(stats));
  return { earned: earned.length, total: stickerDefs.length };
}

