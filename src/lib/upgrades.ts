export type FocusAura = "ink" | "ember" | "ocean" | "orbit";

export type UpgradeId =
  | "spotlight"
  | "focus-aura"
  | "coach-cards"
  | "rewind"
  | "nameplate"
  | "pet-comet";

export type Upgrade = {
  id: UpgradeId;
  label: string;
  eyebrow: string;
  detail: string;
  effect: string;
  price: number;
  accent: string;
};

export const upgradeCatalog: Upgrade[] = [
  {
    id: "spotlight",
    label: "Topic Spotlight",
    eyebrow: "Practice power",
    detail: "Lock one topic. Your next 5 practice questions come from it.",
    effect: "3 activations included",
    price: 45,
    accent: "lime",
  },
  {
    id: "focus-aura",
    label: "Focus Auras",
    eyebrow: "Session skin",
    detail: "Switch the focus shell between four live atmospheres.",
    effect: "Ember, Ocean and Orbit unlocked",
    price: 60,
    accent: "tangerine",
  },
  {
    id: "coach-cards",
    label: "Coach Cards",
    eyebrow: "Doubt shortcuts",
    detail: "One-tap question starters that push the solver for concepts, not guesses.",
    effect: "6 prompt cards in Doubt Solver",
    price: 50,
    accent: "butter",
  },
  {
    id: "rewind",
    label: "Boss Rewind",
    eyebrow: "Rematch token",
    detail: "Add one extra Boss Arena run without waiting for the next cycle.",
    effect: "1 rematch token",
    price: 80,
    accent: "lime",
  },
  {
    id: "nameplate",
    label: "Nameplate Forge",
    eyebrow: "Identity flex",
    detail: "Rename your desk badge and pin a mini title under your avatar.",
    effect: "Custom desk title",
    price: 35,
    accent: "butter",
  },
  {
    id: "pet-comet",
    label: "Comet Pet",
    eyebrow: "Pet upgrade",
    detail: "Give your pet a trail comet that reacts when you finish a focus run.",
    effect: "Animated pet trail",
    price: 55,
    accent: "tangerine",
  },
];

export const focusAuras: { id: FocusAura; label: string; shell: string; glow: string }[] = [
  { id: "ink", label: "Ink", shell: "bg-ink", glow: "from-lime/10 via-transparent to-transparent" },
  { id: "ember", label: "Ember", shell: "bg-[#1a0d08]", glow: "from-tangerine/20 via-tangerine/5 to-transparent" },
  { id: "ocean", label: "Ocean", shell: "bg-[#06151c]", glow: "from-cyan-400/20 via-cyan-400/5 to-transparent" },
  { id: "orbit", label: "Orbit", shell: "bg-[#0d0a1c]", glow: "from-fuchsia-400/20 via-fuchsia-400/5 to-transparent" },
];

export const coachPrompts = [
  "Concept samjhao, phir ek solved example do.",
  "Is question ka fastest legitimate method kya hai?",
  "Common trap kya hai aur usse kaise bachun?",
  "Formula yaad karne ka short trick batao.",
  "Meri galti kahan ho sakti hai? Step-by-step check karo.",
  "Isse 2 minute mein kaise solve karte?",
];

export function upgradeById(id: UpgradeId) {
  return upgradeCatalog.find((item) => item.id === id);
}
