import type { StickerId } from "@/lib/stickers";
import type {
  AnswerLogEntry,
  BattleRecord,
  BossResult,
  FocusSession,
  LectureFocusSession,
  MockResult,
  PetMemory,
  ProfileEffect,
  ProfileTheme,
} from "@/lib/types";

export const avatarPresets = [
  { id: "student", emoji: "🧑‍🎓", label: "Student" },
  { id: "topper", emoji: "🥇", label: "Topper" },
  { id: "genius", emoji: "🧠", label: "Genius" },
  { id: "rocket", emoji: "🚀", label: "Rocket" },
  { id: "chai", emoji: "☕", label: "Chai" },
  { id: "lion", emoji: "🦁", label: "Lion" },
  { id: "fox", emoji: "🦊", label: "Fox" },
  { id: "panda", emoji: "🐼", label: "Panda" },
  { id: "tiger", emoji: "🐯", label: "Tiger" },
  { id: "dragon", emoji: "🐉", label: "Dragon" },
  { id: "ninja", emoji: "🥷", label: "Ninja" },
  { id: "astro", emoji: "👨‍🚀", label: "Astronaut" },
  { id: "alien", emoji: "👽", label: "Alien" },
  { id: "captain", emoji: "🧢", label: "Captain" },
  { id: "star", emoji: "⭐", label: "Star" },
  { id: "fire", emoji: "🔥", label: "Fire" },
  { id: "ghost", emoji: "👻", label: "Ghost" },
  { id: "crown", emoji: "👑", label: "Crown" },
] as const;

export const profileThemes: Record<
  ProfileTheme,
  { id: ProfileTheme; label: string; banner: string; ring: string; dot: string; chip: string; glow: string }
> = {
  lime: {
    id: "lime",
    label: "Lime",
    banner: "from-lime/45 via-emerald-500/10 to-ink",
    ring: "ring-lime/60",
    dot: "bg-lime",
    chip: "border-lime/30 bg-lime/10 text-lime",
    glow: "bg-lime/20",
  },
  tangerine: {
    id: "tangerine",
    label: "Tangerine",
    banner: "from-tangerine/45 via-orange-500/10 to-ink",
    ring: "ring-tangerine/60",
    dot: "bg-tangerine",
    chip: "border-tangerine/30 bg-tangerine/10 text-tangerine",
    glow: "bg-tangerine/20",
  },
  butter: {
    id: "butter",
    label: "Butter",
    banner: "from-butter/45 via-yellow-500/10 to-ink",
    ring: "ring-butter/60",
    dot: "bg-butter",
    chip: "border-butter/30 bg-butter/10 text-butter",
    glow: "bg-butter/20",
  },
  ocean: {
    id: "ocean",
    label: "Ocean",
    banner: "from-cyan-400/40 via-sky-500/10 to-ink",
    ring: "ring-cyan-400/60",
    dot: "bg-cyan-400",
    chip: "border-cyan-400/30 bg-cyan-400/10 text-cyan-300",
    glow: "bg-cyan-400/20",
  },
  violet: {
    id: "violet",
    label: "Violet",
    banner: "from-violet-500/40 via-fuchsia-500/10 to-ink",
    ring: "ring-violet-400/60",
    dot: "bg-violet-400",
    chip: "border-violet-400/30 bg-violet-400/10 text-violet-300",
    glow: "bg-violet-400/20",
  },
};

export const profileThemeList = Object.values(profileThemes);

export function themeFor(theme: ProfileTheme | undefined) {
  const key = theme && profileThemes[theme] ? theme : "lime";
  return profileThemes[key];
}

export const profileEffects: {
  id: ProfileEffect;
  label: string;
  detail: string;
  price: number;
  emoji: string;
  className: string;
}[] = [
  { id: "none", label: "Plain", detail: "Clean, no drama.", price: 0, emoji: "○", className: "" },
  {
    id: "glow",
    label: "Soft glow",
    detail: "A quiet little halo.",
    price: 120,
    emoji: "✦",
    className: "shadow-[0_0_0_4px_rgba(190,255,80,0.14),0_0_26px_rgba(190,255,80,0.28)]",
  },
  {
    id: "spark",
    label: "Sparkle",
    detail: "Thoda sa chamak.",
    price: 220,
    emoji: "✨",
    className: "animate-wiggle shadow-[0_0_30px_rgba(190,255,80,0.45),0_0_60px_rgba(190,255,80,0.18)]",
  },
  {
    id: "orbit",
    label: "Orbit",
    detail: "Satellite energy.",
    price: 360,
    emoji: "🛰️",
    className: "ring-2 ring-cyan-300/60 ring-offset-2 ring-offset-ink shadow-[0_0_30px_rgba(56,189,248,0.4)]",
  },
  {
    id: "flame",
    label: "On fire",
    detail: "Streak flex enabled.",
    price: 480,
    emoji: "🔥",
    className: "animate-wiggle shadow-[0_0_36px_rgba(255,140,60,0.55),0_0_70px_rgba(255,90,0,0.28)] ring-2 ring-orange-400/50",
  },
  {
    id: "aurora",
    label: "Aurora",
    detail: "Rangeen lehrein.",
    price: 640,
    emoji: "🌈",
    className:
      "animate-float-slow shadow-[0_0_34px_rgba(168,85,247,0.45),0_0_64px_rgba(34,211,238,0.3)] ring-2 ring-violet-400/50",
  },
  {
    id: "neon",
    label: "Neon",
    detail: "Dhoom machale.",
    price: 820,
    emoji: "⚡",
    className:
      "ring-2 ring-lime/70 ring-offset-2 ring-offset-ink shadow-[0_0_24px_rgba(190,255,80,0.7),0_0_52px_rgba(190,255,80,0.35)]",
  },
  {
    id: "legend",
    label: "Legend",
    detail: "Sabse upar.",
    price: 1200,
    emoji: "👑",
    className:
      "animate-float ring-2 ring-amber-300/80 ring-offset-2 ring-offset-ink shadow-[0_0_30px_rgba(251,191,36,0.6),0_0_70px_rgba(251,191,36,0.35)]",
  },
];

export function effectFor(effect: ProfileEffect | null | undefined) {
  return profileEffects.find((item) => item.id === effect) ?? profileEffects[0];
}

export type ProfileStatsInput = {
  xp: number;
  coins: number;
  streak: number;
  bestStreak: number;
  answered: number;
  correct: number;
  mistakesFixed: number;
  answerLog: AnswerLogEntry[];
  mockResults: MockResult[];
  bossResults: BossResult[];
  focusSessions: FocusSession[];
  lectureFocusSessions: LectureFocusSession[];
  battles: BattleRecord[];
  stickers: StickerId[];
  petMemories: PetMemory[];
};

export type ProfileBadge = {
  id: string;
  emoji: string;
  label: string;
  detail: string;
  earned: boolean;
};

export function totalFocusMinutes(input: Pick<ProfileStatsInput, "focusSessions" | "lectureFocusSessions">) {
  const focus = input.focusSessions.reduce((sum, session) => sum + (session.completed ? session.minutes : 0), 0);
  const lecture = input.lectureFocusSessions.reduce((sum, session) => sum + session.focusMinutes, 0);
  return Math.round(focus + lecture);
}

export function formatFocus(minutes: number) {
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest ? `${hours}h ${rest}m` : `${hours}h`;
}

export function deriveBadges(input: ProfileStatsInput): ProfileBadge[] {
  const focusMinutes = totalFocusMinutes(input);
  const accuracy = input.answered ? Math.round((input.correct / input.answered) * 100) : 0;
  const nightSessions = input.focusSessions.filter((session) => {
    const hour = new Date(session.startedAt).getHours();
    return hour >= 22 || hour < 5;
  }).length;

  return [
    { id: "first", emoji: "🎬", label: "First steps", detail: "Answer your first question.", earned: input.answered >= 1 },
    { id: "century", emoji: "💯", label: "Century", detail: "Answer 100 questions.", earned: input.answered >= 100 },
    {
      id: "sharp",
      emoji: "🎯",
      label: "Sharp shooter",
      detail: "80% accuracy over 20 answers.",
      earned: input.answered >= 20 && accuracy >= 80,
    },
    { id: "streak7", emoji: "🔥", label: "Week strong", detail: "Reach a 7-day streak.", earned: input.bestStreak >= 7 },
    { id: "streak30", emoji: "🌙", label: "Monthly grind", detail: "Reach a 30-day streak.", earned: input.bestStreak >= 30 },
    {
      id: "fixer",
      emoji: "🛠️",
      label: "Mistake slayer",
      detail: "Fix 25 mistakes.",
      earned: input.mistakesFixed >= 25,
    },
    {
      id: "mock",
      emoji: "📝",
      label: "Mock regular",
      detail: "Take 3 mock tests.",
      earned: input.mockResults.length >= 3,
    },
    {
      id: "boss",
      emoji: "👑",
      label: "Boss slayer",
      detail: "Win a boss fight.",
      earned: input.bossResults.some((result) => result.won),
    },
    {
      id: "focus",
      emoji: "⏱️",
      label: "Deep work",
      detail: "Log 10 hours of focus.",
      earned: focusMinutes >= 600,
    },
    {
      id: "night",
      emoji: "🦉",
      label: "Night owl",
      detail: "Finish a late focus session.",
      earned: nightSessions >= 1,
    },
    {
      id: "battle",
      emoji: "⚔️",
      label: "Duel winner",
      detail: "Win a battle.",
      earned: input.battles.some((battle) => battle.result === "win"),
    },
    {
      id: "stickers",
      emoji: "🗂️",
      label: "Collector",
      detail: "Unlock 6 stickers.",
      earned: input.stickers.length >= 6,
    },
  ];
}

export type ActivityItem = {
  id: string;
  emoji: string;
  title: string;
  detail: string;
  at: string;
};

function shortDate(at: string) {
  const date = new Date(at);
  if (Number.isNaN(date.getTime())) return "recently";
  return date.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}

export function activityFeed(input: ProfileStatsInput): ActivityItem[] {
  const items: ActivityItem[] = [];

  input.answerLog.slice(-5).forEach((entry) => {
    items.push({
      id: entry.id || `answer-${entry.at}`,
      emoji: entry.correct ? "✅" : "🔁",
      title: entry.correct ? "Question cracked" : "Mistake logged",
      detail: `${entry.subject} · ${entry.topic}`,
      at: entry.at,
    });
  });

  input.focusSessions.filter((session) => session.completed).slice(-4).forEach((session) => {
    items.push({
      id: session.id,
      emoji: "⏱️",
      title: `${session.minutes} min focus`,
      detail: session.task || "Deep work session",
      at: session.startedAt,
    });
  });

  input.mockResults.slice(-3).forEach((result) => {
    items.push({
      id: result.id,
      emoji: "📝",
      title: `Mock · ${result.score}/${result.maxScore}`,
      detail: result.label || "Practice mock",
      at: result.takenAt,
    });
  });

  input.bossResults.slice(-3).forEach((result) => {
    items.push({
      id: result.id,
      emoji: result.won ? "👑" : "🛡️",
      title: result.won ? "Boss defeated" : "Boss attempted",
      detail: `${result.chapter} · ${result.subject}`,
      at: result.at,
    });
  });

  input.battles.slice(-3).forEach((battle) => {
    items.push({
      id: battle.id,
      emoji: battle.result === "win" ? "⚔️" : "🎮",
      title: battle.result === "win" ? "Battle won" : "Battle played",
      detail: `${battle.subject} · ${battle.score} pts`,
      at: battle.at,
    });
  });

  input.petMemories.slice(-2).forEach((memory) => {
    items.push({
      id: memory.id,
      emoji: "🐾",
      title: memory.text,
      detail: "Pet memory",
      at: memory.at,
    });
  });

  return items
    .sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime())
    .slice(0, 8)
    .map((item) => ({ ...item, at: shortDate(item.at) }));
}
