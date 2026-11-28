export type View = "today" | "planner" | "practice" | "notes";

export type Difficulty = "easy" | "medium" | "hard";

export type PlanKind = "lecture" | "notes" | "practice" | "pyq" | "revision" | "mock" | "focus" | "rest";

export type PlanBlock = {
  id: string;
  title: string;
  kind: PlanKind;
  minutes: number;
  subject: string;
  chapter: string;
  done: boolean;
  note?: string;
};

export type PlanDay = {
  id: string;
  label: string;
  blocks: PlanBlock[];
};

export type Planner = {
  exam: string;
  level: string;
  targetDate: string;
  minutesPerDay: number;
  daysPerWeek: number;
  pace: string;
  intent: string;
  weakSubjects: string[];
  days: PlanDay[];
  createdAt: string;
};

export type Profile = {
  name: string;
  exam: string;
  klass: string;
  level: string;
  targetDate: string;
  weakSubjects: string[];
  minutesPerDay: number;
  daysPerWeek: number;
  intent?: string;
};

export type Note = {
  id: string;
  title: string;
  body: string;
  subject: string;
  createdAt: string;
};

export type PracticeQuestion = {
  id: string;
  subject: string;
  topic: string;
  difficulty: Difficulty;
  prompt: string;
  options: string[];
  answer: number;
  explanation: string;
};

export type AssistantMessage = {
  id: string;
  role: "assistant" | "user";
  text: string;
  at: string;
};
