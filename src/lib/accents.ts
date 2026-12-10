export type Tone = "lime" | "tangerine" | "butter" | "berry" | "sky" | "mint" | "coral";

export const toneCycle: Tone[] = ["lime", "tangerine", "sky", "berry", "mint", "butter", "coral"];

export type ToneStyle = {
  text: string;
  bg: string;
  soft: string;
  fainter: string;
  border: string;
  borderSolid: string;
  gradient: string;
  shadow: string;
  ring: string;
  from: string;
  solid: string;
  solidSoft: string;
  solidShadow: string;
  solidText: string;
};

export const toneStyles: Record<Tone, ToneStyle> = {
  lime: {
    text: "text-lime",
    bg: "bg-lime",
    soft: "bg-lime/15",
    fainter: "bg-lime/[0.07]",
    border: "border-lime/35",
    borderSolid: "border-lime",
    gradient: "bg-gradient-to-br from-lime/35 via-lime/10 to-transparent",
    shadow: "shadow-[0_18px_50px_-22px_rgba(215,255,62,0.65)]",
    ring: "ring-lime/40",
    from: "from-lime/30",
    solid: "bg-lime text-ink",
    solidSoft: "bg-lime/25 text-ink",
    solidShadow: "shadow-[5px_5px_0_0_#0B0B0C]",
    solidText: "text-lime",
  },
  tangerine: {
    text: "text-tangerine",
    bg: "bg-tangerine",
    soft: "bg-tangerine/15",
    fainter: "bg-tangerine/[0.07]",
    border: "border-tangerine/35",
    borderSolid: "border-tangerine",
    gradient: "bg-gradient-to-br from-tangerine/35 via-tangerine/10 to-transparent",
    shadow: "shadow-[0_18px_50px_-22px_rgba(255,138,76,0.65)]",
    ring: "ring-tangerine/40",
    from: "from-tangerine/30",
    solid: "bg-tangerine text-ink",
    solidSoft: "bg-tangerine/25 text-ink",
    solidShadow: "shadow-[5px_5px_0_0_#0B0B0C]",
    solidText: "text-tangerine",
  },
  butter: {
    text: "text-butter",
    bg: "bg-butter",
    soft: "bg-butter/20",
    fainter: "bg-butter/[0.09]",
    border: "border-butter/35",
    borderSolid: "border-butter",
    gradient: "bg-gradient-to-br from-butter/35 via-butter/10 to-transparent",
    shadow: "shadow-[0_18px_50px_-22px_rgba(244,211,94,0.65)]",
    ring: "ring-butter/40",
    from: "from-butter/30",
    solid: "bg-butter text-ink",
    solidSoft: "bg-butter/25 text-ink",
    solidShadow: "shadow-[5px_5px_0_0_#0B0B0C]",
    solidText: "text-butter",
  },
  berry: {
    text: "text-berry",
    bg: "bg-berry",
    soft: "bg-berry/15",
    fainter: "bg-berry/[0.07]",
    border: "border-berry/35",
    borderSolid: "border-berry",
    gradient: "bg-gradient-to-br from-berry/35 via-berry/10 to-transparent",
    shadow: "shadow-[0_18px_50px_-22px_rgba(255,93,143,0.6)]",
    ring: "ring-berry/40",
    from: "from-berry/30",
    solid: "bg-berry text-ink",
    solidSoft: "bg-berry/25 text-ink",
    solidShadow: "shadow-[5px_5px_0_0_#0B0B0C]",
    solidText: "text-berry",
  },
  sky: {
    text: "text-sky",
    bg: "bg-sky",
    soft: "bg-sky/15",
    fainter: "bg-sky/[0.07]",
    border: "border-sky/35",
    borderSolid: "border-sky",
    gradient: "bg-gradient-to-br from-sky/35 via-sky/10 to-transparent",
    shadow: "shadow-[0_18px_50px_-22px_rgba(99,199,255,0.6)]",
    ring: "ring-sky/40",
    from: "from-sky/30",
    solid: "bg-sky text-ink",
    solidSoft: "bg-sky/25 text-ink",
    solidShadow: "shadow-[5px_5px_0_0_#0B0B0C]",
    solidText: "text-sky",
  },
  mint: {
    text: "text-mint",
    bg: "bg-mint",
    soft: "bg-mint/15",
    fainter: "bg-mint/[0.07]",
    border: "border-mint/35",
    borderSolid: "border-mint",
    gradient: "bg-gradient-to-br from-mint/35 via-mint/10 to-transparent",
    shadow: "shadow-[0_18px_50px_-22px_rgba(93,242,196,0.6)]",
    ring: "ring-mint/40",
    from: "from-mint/30",
    solid: "bg-mint text-ink",
    solidSoft: "bg-mint/25 text-ink",
    solidShadow: "shadow-[5px_5px_0_0_#0B0B0C]",
    solidText: "text-mint",
  },
  coral: {
    text: "text-coral",
    bg: "bg-coral",
    soft: "bg-coral/15",
    fainter: "bg-coral/[0.07]",
    border: "border-coral/35",
    borderSolid: "border-coral",
    gradient: "bg-gradient-to-br from-coral/35 via-coral/10 to-transparent",
    shadow: "shadow-[0_18px_50px_-22px_rgba(255,122,102,0.6)]",
    ring: "ring-coral/40",
    from: "from-coral/30",
    solid: "bg-coral text-ink",
    solidSoft: "bg-coral/25 text-ink",
    solidShadow: "shadow-[5px_5px_0_0_#0B0B0C]",
    solidText: "text-coral",
  },
};

const subjectToneMap: Record<string, Tone> = {
  Mathematics: "lime",
  Maths: "lime",
  Physics: "sky",
  Chemistry: "tangerine",
  Biology: "mint",
  Science: "mint",
  "Social Science": "butter",
  English: "berry",
  "General Test": "coral",
  General: "coral",
  "General Ability": "coral",
  "Logical Reasoning": "butter",
};

export function subjectTone(subject: string | null | undefined): Tone {
  if (!subject) return "lime";
  return subjectToneMap[subject] ?? toneCycle[Math.abs(hash(subject)) % toneCycle.length];
}

export function toneAt(index: number): Tone {
  return toneCycle[((index % toneCycle.length) + toneCycle.length) % toneCycle.length];
}

function hash(value: string) {
  let result = 0;
  for (let index = 0; index < value.length; index += 1) {
    result = (result << 5) - result + value.charCodeAt(index);
    result |= 0;
  }
  return result;
}
