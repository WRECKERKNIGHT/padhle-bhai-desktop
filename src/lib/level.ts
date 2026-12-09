export type LevelTier = {
  level: number;
  name: string;
  minXp: number;
  nextXp: number | null;
};

const TIERS: { name: string; span: number }[] = [
  { name: "Beginner", span: 5 },
  { name: "Learner", span: 5 },
  { name: "Focused", span: 5 },
  { name: "Sharp", span: 5 },
  { name: "Advanced", span: 5 },
  { name: "Topper", span: 5 },
  { name: "Legend", span: 0 },
];

const XP_PER_LEVEL = 120;

export function levelFromXp(xp: number): LevelTier {
  const safeXp = Math.max(0, Math.floor(xp));
  const rawLevel = Math.floor(safeXp / XP_PER_LEVEL) + 1;
  let remaining = rawLevel;
  let name = TIERS[TIERS.length - 1].name;
  for (const tier of TIERS) {
    if (tier.span === 0) {
      name = tier.name;
      break;
    }
    if (remaining <= tier.span) {
      name = tier.name;
      break;
    }
    remaining -= tier.span;
  }
  return {
    level: rawLevel,
    name,
    minXp: (rawLevel - 1) * XP_PER_LEVEL,
    nextXp: rawLevel * XP_PER_LEVEL,
  };
}

export function levelProgress(xp: number): number {
  const tier = levelFromXp(xp);
  if (tier.nextXp === null) return 1;
  const span = tier.nextXp - tier.minXp;
  if (span <= 0) return 1;
  return Math.min(1, (Math.max(0, xp) - tier.minXp) / span);
}

export function levelLabel(xp: number): string {
  const tier = levelFromXp(xp);
  return `Lv ${tier.level} · ${tier.name}`;
}
