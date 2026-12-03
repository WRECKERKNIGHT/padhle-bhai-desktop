export type MissionId = "fix" | "drill" | "recall";

export type MissionDef = {
  id: MissionId;
  title: string;
  meta: string;
  href: string;
  xp: number;
  coins: number;
};

export const missionDefs: MissionDef[] = [
  {
    id: "fix",
    title: "Fix 1 mistake",
    meta: "Return to the question that got you",
    href: "/app/mistakes",
    xp: 40,
    coins: 5,
  },
  {
    id: "drill",
    title: "Run a 60-second drill",
    meta: "Five rapid questions, instant why",
    href: "/app/practice",
    xp: 40,
    coins: 5,
  },
  {
    id: "recall",
    title: "Recall one card",
    meta: "Close the book. Say it out loud.",
    href: "/app/practice",
    xp: 20,
    coins: 2,
  },
];

export const missionById = new Map(missionDefs.map((mission) => [mission.id, mission]));

export const missionBonus = {
  xp: 40,
  coins: 10,
  label: "Full desk bonus",
};
