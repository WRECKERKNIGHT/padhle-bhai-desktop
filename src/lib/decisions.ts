import type { DecisionChoice } from "./types";

export type DecisionInput = {
  minutes: number;
  energy: "low" | "medium" | "high";
  mood: "panic" | "okay" | "bored";
  mistakes: number;
  dueBlocks: number;
  notes: number;
  focusMinutesToday: number;
  daysToExam: number;
};

export type Decision = {
  choice: DecisionChoice;
  title: string;
  reason: string;
  href: string;
  minutes: number;
  pet: string;
};

export function decide(input: DecisionInput): Decision {
  const { minutes, energy, mood, mistakes, dueBlocks, notes, focusMinutesToday, daysToExam } = input;

  if (mood === "panic") {
    return {
      choice: "fix",
      title: "Fix one mistake. That's it.",
      reason: "Panic is not a study plan. One repaired question lowers the noise more than a new chapter.",
      href: "/app/mistakes",
      minutes: Math.min(15, minutes),
      pet: "Saans le. Ek question. Main yahin hoon.",
    };
  }

  if (minutes <= 10) {
    if (mistakes > 0) {
      return {
        choice: "fix",
        title: "Mistake vault, 8 minutes",
        reason: "Short window, high return. Re-answer one wrong question and log why.",
        href: "/app/mistakes",
        minutes: 8,
        pet: "8 minute. Ek galti sudhar. Bas.",
      };
    }
    return {
      choice: "practice",
      title: "Quick 5",
      reason: "Five questions fit before the next class. No setup, no ceremony.",
      href: "/app/practice",
      minutes: 8,
      pet: "Five sawaal. Phone neeche.",
    };
  }

  if (energy === "low") {
    if (notes > 0 && minutes >= 20) {
      return {
        choice: "notes",
        title: "Revise one note, then stop",
        reason: "Low energy is for recall, not new concepts. Read one note and say it out loud.",
        href: "/app/notes",
        minutes: 15,
        pet: "Aaj brain slow hai. Revision kar, naya chapter nahi.",
      };
    }
    return {
      choice: "rest",
      title: "Actual rest",
      reason: "You flagged low energy and there's no emergency. A 20-minute reset beats fake studying.",
      href: "/app/focus",
      minutes: 20,
      pet: "So ja. Main streak nahi todunga.",
    };
  }

  if (daysToExam <= 14) {
    return {
      choice: "mock",
      title: "Short timed mock",
      reason: `${daysToExam} days left. Exam mode beats comfort revision now.`,
      href: "/app/test/mock",
      minutes: Math.min(45, minutes),
      pet: "Exam paas hai. Timer chala.",
    };
  }

  if (dueBlocks > 0) {
    return {
      choice: "practice",
      title: "Plan block, then questions",
      reason: `${dueBlocks} planner block${dueBlocks === 1 ? "" : "s"} pending. Clear the plan before adding new content.`,
      href: "/app/planner",
      minutes: Math.min(30, minutes),
      pet: "Plan already bana hai. Follow kar.",
    };
  }

  if (energy === "high" && minutes >= 40) {
    return {
      choice: "lecture",
      title: "One lecture + notes",
      reason: "High energy and a long window. Use it for a concept you keep avoiding.",
      href: "/app/lectures",
      minutes: Math.min(45, minutes),
      pet: "Aaj dimaag chalu hai. Hard chapter utha.",
    };
  }

  if (focusMinutesToday === 0 && minutes >= 20) {
    return {
      choice: "focus",
      title: "25-minute focus block",
      reason: "You haven't logged any focus time today. Start with the timer, choose the task inside.",
      href: "/app/focus",
      minutes: 25,
      pet: "Ek block. Phone dusre room mein.",
    };
  }

  if (mood === "bored") {
    return {
      choice: "battle",
      title: "Challenge a friend",
      reason: "Boredom responds to stakes. A 1v1 room is still practice, just less lonely.",
      href: "/app/battle",
      minutes: Math.min(20, minutes),
      pet: "Bore ho raha hai? Kisi ko haraa.",
    };
  }

  return {
    choice: "practice",
    title: "Adaptive 6",
    reason: "No red flags. Run the adaptive set and let the engine pick the weak spots.",
    href: "/app/practice",
    minutes: Math.min(25, minutes),
    pet: "Normal din. Normal grind. Chalo.",
  };
}
