import type { PetAccessory, PetMood } from "./types";

export type PetActivity = {
  focusMinutesToday: number;
  planDoneRatio: number;
  streak: number;
  mistakesOpen: number;
  lastMockScore: number | null;
};

export function petMoodFromActivity(activity: PetActivity): PetMood {
  if (activity.focusMinutesToday >= 50) return "hype";
  if (activity.planDoneRatio >= 0.75 && activity.streak > 0) return "hype";
  if (activity.focusMinutesToday >= 20) return "happy";
  if (activity.planDoneRatio >= 0.4) return "happy";
  if (activity.mistakesOpen > 8) return "sad";
  if (activity.streak === 0) return "sleepy";
  if (activity.lastMockScore !== null && activity.lastMockScore < 35) return "focus";
  return "idle";
}

export function petAccessoryFromActivity(activity: PetActivity): PetAccessory {
  if (activity.streak >= 7) return "halo";
  if (activity.planDoneRatio >= 0.75) return "crown";
  if (activity.focusMinutesToday >= 50) return "headphones";
  if (activity.focusMinutesToday >= 20) return "aura";
  return "none";
}

export type ScreenTimeVerdict = {
  mood: PetMood;
  tone: "good" | "warning" | "slam";
  headline: string;
  line: string;
};

export function petScreenTimeVerdict(totalMinutes: number, distractingMinutes: number): ScreenTimeVerdict {
  if (distractingMinutes >= 150) {
    return {
      mood: "ko",
      tone: "slam",
      headline: "Pet ne haan chhod di",
      line: `${distractingMinutes} minute other apps me? Bhai, tu scroll ka Olympic athlete ban gaya hai.`,
    };
  }
  if (distractingMinutes >= 75) {
    return {
      mood: "glazed",
      tone: "slam",
      headline: "Thoda zyada ho gaya",
      line: `${distractingMinutes} minute distraction. Pet ne phone utha ke door rakha hai. Ab number do.`,
    };
  }
  if (distractingMinutes >= 40) {
    return {
      mood: "sad",
      tone: "warning",
      headline: "Pet thoda sad hai",
      line: `${distractingMinutes} minute other apps. Ek 25-minute focus block aur sab theek ho jayega.`,
    };
  }
  if (totalMinutes <= 10) {
    return {
      mood: "sleepy",
      tone: "warning",
      headline: "Phone hi nahi chala",
      line: "Usage data nahi mila ya phone bahut kam chala. Permission check kar le, warna pet suspect karega.",
    };
  }
  return {
    mood: "proud",
    tone: "good",
    headline: "Pet ne nod kiya",
    line: `Sirf ${distractingMinutes} minute distraction. Aaj ka bhai thoda sane hai.`,
  };
}
