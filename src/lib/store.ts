"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { dateKey } from "./utils";
import { missionBonus, missionById, type MissionId } from "./missions";
import { profileEffects } from "./profile-data";
import { ratingDeltaForAnswer } from "./rating";
import { stickerRules, type StickerId } from "./stickers";
import { upgradeById, type FocusAura, type UpgradeId } from "./upgrades";
import type {
  AnswerLogEntry,
  AttemptStat,
  BattleRecord,
  BossResult,
  ChatMessage,
  Difficulty,
  FocusSession,
  LectureFocusSession,
  LectureProgress,
  MockResult,
  Note,
  PetAccessory,
  PetColor,
  PetKind,
  PetMemory,
  PetTrick,
  PlanBlock,
  Planner,
  Profile,
  ProfileEffect,
  Squad,
  SquadMessage,
  Subject,
  SyllabusStatus,
} from "./types";

type TodayStats = {
  date: string;
  answered: number;
  correct: number;
  xp: number;
};

type DraftPet = {
  name: string;
  color: PetColor;
  kind?: PetKind;
  accessory?: PetAccessory;
};

type Spotlight = {
  topic: string;
  uses: number;
  at: string;
};

type Store = {
  profile: Profile | null;
  draftPet: DraftPet | null;
  xp: number;
  coins: number;
  rating: number;
  ownedUpgrades: UpgradeId[];
  focusAura: FocusAura;
  spotlightCharges: number;
  spotlight: Spotlight | null;
  rewindTokens: number;
  streak: number;
  bestStreak: number;
  streakFreezes: number;
  lastFreezeAt: string | null;
  lastActive: string | null;
  answered: number;
  correct: number;
  today: TodayStats;
  mistakes: string[];
  fixes: Record<string, number>;
  mistakesFixed: number;
  attempts: Record<string, AttemptStat>;
  answerLog: AnswerLogEntry[];
  missions: Record<string, boolean>;
  missionClaims: Record<string, boolean>;
  mockResults: MockResult[];
  bossResults: BossResult[];
  stickers: StickerId[];
  squad: Squad | null;
  squadMessages: SquadMessage[];
  planner: Planner | null;
  syllabus: Record<string, SyllabusStatus>;
  notes: Note[];
  lectures: LectureProgress[];
  focusSessions: FocusSession[];
  lectureFocusSessions: LectureFocusSession[];
  battles: BattleRecord[];
  chat: ChatMessage[];
  petBond: number;
  petMemories: PetMemory[];
  tourSeenAt: string | null;
  guestMode: boolean;
  setDraftPet: (pet: DraftPet) => void;
  completeOnboarding: (profile: Profile) => void;
  completeTour: () => void;
  startGuest: () => void;
  endGuest: () => void;
  updateProfile: (patch: Partial<Profile>) => void;
  buyEffect: (id: ProfileEffect) => boolean;
  equipEffect: (id: ProfileEffect) => void;
  buyUpgrade: (id: UpgradeId) => boolean;
  setFocusAura: (aura: FocusAura) => boolean;
  setDeskTitle: (title: string) => void;
  activateSpotlight: (topic: string) => boolean;
  consumeSpotlight: () => void;
  consumeRewind: () => boolean;
  recordAnswer: (input: {
    questionId: string;
    correct: boolean;
    xp: number;
    subject?: Subject;
    topic?: string;
    difficulty?: Difficulty;
    durationSec?: number;
    mode?: AnswerLogEntry["mode"];
  }) => void;
  clearMistake: (questionId: string) => void;
  toggleMission: (missionId: string) => void;
  recordMock: (result: MockResult) => void;
  recordBoss: (result: BossResult) => void;
  unlockSticker: (id: StickerId) => void;
  createSquad: (input: {
    name: string;
    memberName: string;
    goal?: number;
    intent?: string;
    sessionMinutes?: number;
    code?: string;
  }) => void;
  joinSquad: (input: {
    code: string;
    memberName: string;
    details?: { name: string; intent: string; goal: number; sessionMinutes: number };
  }) => void;
  addSquadMember: (name: string) => void;
  removeSquadMember: (memberId: string) => void;
  toggleSquadCheckIn: (memberId: string) => void;
  updateSquadGoal: (goal: number) => void;
  updateSquadIntent: (intent: string) => void;
  updateSquadSession: (minutes: number) => void;
  startSquadSession: () => void;
  endSquadSession: () => void;
  leaveSquad: () => void;
  sendSquadMessage: (body: string) => void;
  receiveSquadMessage: (message: SquadMessage) => void;
  hydrateSquadMessages: (messages: SquadMessage[]) => void;
  clearSquadMessages: () => void;
  setPlanner: (planner: Planner) => void;
  togglePlanBlock: (dayId: string, blockId: string) => void;
  addPlanBlock: (dayId: string, block: PlanBlock) => void;
  removePlanBlock: (dayId: string, blockId: string) => void;
  setSyllabusStatus: (key: string, status: SyllabusStatus) => void;
  upsertNote: (note: Note) => void;
  deleteNote: (id: string) => void;
  recordLecture: (lecture: LectureProgress) => void;
  updateLectureProgress: (lecture: LectureProgress) => void;
  recordFocus: (session: FocusSession) => void;
  recordLectureFocus: (session: LectureFocusSession) => void;
  recordBattle: (battle: BattleRecord) => void;
  addChatMessage: (message: ChatMessage) => void;
  clearChat: () => void;
  playWithPet: (trick: PetTrick) => void;
  resetAll: () => void;
};

const emptyToday = (): TodayStats => ({ date: dateKey(), answered: 0, correct: 0, xp: 0 });

const initialData = () => ({
  profile: null,
  draftPet: null,
  xp: 0,
  coins: 0,
  rating: 0,
  ownedUpgrades: [] as UpgradeId[],
  focusAura: "ink" as FocusAura,
  spotlightCharges: 0,
  spotlight: null as Spotlight | null,
  rewindTokens: 0,
  streak: 0,
  bestStreak: 0,
  streakFreezes: 1,
  lastFreezeAt: null,
  lastActive: null,
  answered: 0,
  correct: 0,
  today: emptyToday(),
  mistakes: [] as string[],
  fixes: {} as Record<string, number>,
  mistakesFixed: 0,
  attempts: {} as Record<string, AttemptStat>,
  answerLog: [] as AnswerLogEntry[],
  missions: {} as Record<string, boolean>,
  missionClaims: {} as Record<string, boolean>,
  mockResults: [] as MockResult[],
  bossResults: [] as BossResult[],
  stickers: [] as StickerId[],
  squad: null as Squad | null,
  squadMessages: [] as SquadMessage[],
  planner: null as Planner | null,
  syllabus: {} as Record<string, SyllabusStatus>,
  notes: [] as Note[],
  lectures: [] as LectureProgress[],
  focusSessions: [] as FocusSession[],
  lectureFocusSessions: [] as LectureFocusSession[],
  battles: [] as BattleRecord[],
  chat: [] as ChatMessage[],
  petBond: 0,
  petMemories: [] as PetMemory[],
  tourSeenAt: null as string | null,
  guestMode: false,
});

type StickerInput = Pick<Store, "answered" | "streak" | "mistakesFixed" | "mockResults" | "squad" | "stickers"> &
  Partial<Pick<Store, "focusSessions" | "notes" | "planner" | "lectures" | "lectureFocusSessions">>;

function withUnlockedStickers(state: StickerInput) {
  const unlocked = new Set<StickerId>(state.stickers);
  for (const rule of stickerRules) {
    if (rule.test(state)) unlocked.add(rule.id);
  }
  return Array.from(unlocked);
}

function withMemory(memories: PetMemory[], memory: PetMemory) {
  return [memory, ...memories.filter((item) => item.key !== memory.key)].slice(0, 40);
}

function newSquadMessageId() {
  return `squad-msg-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

function squadWelcomeMessage(code: string): SquadMessage {
  return {
    id: newSquadMessageId(),
    squadCode: code,
    memberId: "system",
    memberName: "ADDA",
    body: `Room ${code} ban gaya. Baat shuru kar, padhai ka darr chhod.`,
    at: new Date().toISOString(),
    kind: "system",
  };
}

export const useStore = create<Store>()(
  persist(
    (set, get) => ({
      ...initialData(),

      setDraftPet: (pet) => set({ draftPet: pet }),

      completeOnboarding: (profile) => set({ profile, draftPet: null }),

      completeTour: () => set({ tourSeenAt: new Date().toISOString() }),

      startGuest: () => set({ guestMode: true }),

      endGuest: () => set({ guestMode: false }),

      updateProfile: (patch) =>
        set((state) => ({
          profile: state.profile ? { ...state.profile, ...patch } : state.profile,
        })),

      buyEffect: (id) => {
        const effect = profileEffects.find((item) => item.id === id);
        if (!effect || effect.price === 0) return false;
        let bought = false;
        set((state) => {
          const owned = state.profile?.ownedEffects ?? ["none"];
          if (!state.profile || owned.includes(id) || state.coins < effect.price) return state;
          bought = true;
          return {
            coins: state.coins - effect.price,
            profile: { ...state.profile, ownedEffects: [...owned, id], equippedEffect: id },
          };
        });
        return bought;
      },

      equipEffect: (id) =>
        set((state) => {
          const owned = state.profile?.ownedEffects ?? ["none"];
          if (!state.profile || (id !== "none" && !owned.includes(id))) return state;
          return { profile: { ...state.profile, equippedEffect: id } };
        }),

      buyUpgrade: (id) => {
        const upgrade = upgradeById(id);
        if (!upgrade) return false;
        let bought = false;
        set((state) => {
          if (state.ownedUpgrades.includes(id) || state.coins < upgrade.price) return state;
          bought = true;
          return {
            coins: state.coins - upgrade.price,
            ownedUpgrades: [...state.ownedUpgrades, id],
            spotlightCharges: id === "spotlight" ? state.spotlightCharges + 3 : state.spotlightCharges,
            rewindTokens: id === "rewind" ? state.rewindTokens + 1 : state.rewindTokens,
          };
        });
        return bought;
      },

      setFocusAura: (aura) => {
        let changed = false;
        set((state) => {
          if (aura !== "ink" && !state.ownedUpgrades.includes("focus-aura")) return state;
          changed = true;
          return { focusAura: aura };
        });
        return changed;
      },

      setDeskTitle: (title) =>
        set((state) =>
          state.profile && state.ownedUpgrades.includes("nameplate")
            ? { profile: { ...state.profile, deskTitle: title.trim().slice(0, 24) } }
            : state,
        ),

      activateSpotlight: (topic) => {
        let changed = false;
        set((state) => {
          if (!state.ownedUpgrades.includes("spotlight") || state.spotlightCharges < 1 || !topic.trim()) return state;
          changed = true;
          return {
            spotlightCharges: state.spotlightCharges - 1,
            spotlight: { topic: topic.trim().slice(0, 40), uses: 5, at: new Date().toISOString() },
          };
        });
        return changed;
      },

      consumeSpotlight: () =>
        set((state) => {
          if (!state.spotlight) return state;
          const uses = state.spotlight.uses - 1;
          return { spotlight: uses > 0 ? { ...state.spotlight, uses } : null };
        }),

      consumeRewind: () => {
        let spent = false;
        set((state) => {
          if (state.rewindTokens < 1) return state;
          spent = true;
          return { rewindTokens: state.rewindTokens - 1 };
        });
        return spent;
      },

      recordAnswer: ({ questionId, correct, xp, subject, topic, difficulty, durationSec, mode }) => {
        const state = get();
        const today = dateKey();
        const earnedXp = correct ? xp : 10;
        const entry: AnswerLogEntry = {
          id: `ans-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
          questionId,
          subject: subject ?? "General",
          topic: topic ?? "General",
          difficulty: difficulty ?? "medium",
          correct,
          xp: earnedXp,
          at: new Date().toISOString(),
          durationSec,
          mode: mode ?? "practice",
        };
        const isNewDay = state.lastActive !== today;
        const yesterday = dateKey(new Date(Date.now() - 86_400_000));
        const twoDaysAgo = dateKey(new Date(Date.now() - 2 * 86_400_000));
        const usedFreeze = isNewDay && state.lastActive === twoDaysAgo && state.streakFreezes > 0;
        const streak = isNewDay
          ? state.lastActive === yesterday
            ? state.streak + 1
            : usedFreeze
              ? state.streak + 1
              : 1
          : state.streak;
        const streakFreezes = usedFreeze ? state.streakFreezes - 1 : state.streakFreezes;
        const lastFreezeAt = usedFreeze ? today : state.lastFreezeAt;
        const todayStats = state.today.date === today ? state.today : emptyToday();
        const wasMistake = state.mistakes.includes(questionId);
        const fixCount = (state.fixes[questionId] ?? 0) + (wasMistake && correct ? 1 : 0);
        const fixed = wasMistake && correct && fixCount >= 2;
        const nextFixes = { ...state.fixes };
        if (fixed) delete nextFixes[questionId];

        const previousAttempt = state.attempts[questionId] ?? {
          tries: 0,
          correct: 0,
          lastAt: 0,
          lastCorrect: false,
          streak: 0,
        };
        const ratingGain = ratingDeltaForAnswer({
          difficulty: entry.difficulty,
          correct,
          durationSec,
          mode: entry.mode,
          wasMistake,
          questionStreak: correct ? previousAttempt.streak + 1 : 0,
        });
        entry.ratingDelta = ratingGain;

        const attempts = {
          ...state.attempts,
          [questionId]: {
            tries: previousAttempt.tries + 1,
            correct: previousAttempt.correct + (correct ? 1 : 0),
            lastAt: Date.now(),
            lastCorrect: correct,
            streak: correct ? previousAttempt.streak + 1 : 0,
          },
        };

        const mistakesFixed = state.mistakesFixed + (fixed ? 1 : 0);
        const mistakes =
          correct && fixed
            ? state.mistakes.filter((id) => id !== questionId)
            : correct
              ? state.mistakes
              : Array.from(new Set([...state.mistakes, questionId]));
        const freezeMemory: PetMemory | null = usedFreeze
          ? {
              id: `mem-freeze-${today}`,
              key: `freeze-${today}`,
              kind: "streak",
              text: `Streak freeze used. ${streak} day run still alive.`,
              at: new Date().toISOString(),
            }
          : null;

        set({
          xp: state.xp + earnedXp,
          coins: state.coins + (correct ? 5 : 1),
          rating: state.rating + ratingGain,
          streak,
          bestStreak: Math.max(state.bestStreak, streak),
          streakFreezes,
          lastFreezeAt,
          lastActive: today,
          answered: state.answered + 1,
          correct: state.correct + (correct ? 1 : 0),
          today: {
            date: today,
            answered: todayStats.answered + 1,
            correct: todayStats.correct + (correct ? 1 : 0),
            xp: todayStats.xp + earnedXp,
          },
          mistakes,
          fixes: nextFixes,
          mistakesFixed,
          attempts,
          answerLog: [entry, ...(state.answerLog ?? [])].slice(0, 2000),
          petMemories: freezeMemory ? withMemory(state.petMemories, freezeMemory) : state.petMemories,
          stickers: withUnlockedStickers({
            answered: state.answered + 1,
            streak,
            mistakesFixed,
            mockResults: state.mockResults,
            squad: state.squad,
            stickers: state.stickers,
          }),
        });
      },

      clearMistake: (questionId) =>
        set((state) => {
          const nextFixes = { ...state.fixes };
          delete nextFixes[questionId];
          return {
            mistakes: state.mistakes.filter((id) => id !== questionId),
            fixes: nextFixes,
            mistakesFixed: state.mistakesFixed + 1,
            stickers: withUnlockedStickers({
              answered: state.answered,
              streak: state.streak,
              mistakesFixed: state.mistakesFixed + 1,
              mockResults: state.mockResults,
              squad: state.squad,
              stickers: state.stickers,
            }),
          };
        }),

      toggleMission: (missionId) => {
        set((state) => {
          const today = dateKey();
          const key = `${today}:${missionId}`;
          const wasDone = Boolean(state.missions[key]);
          const missions = { ...state.missions, [key]: !wasDone };
          if (wasDone) return { missions };

          const mission = missionById.get(missionId as MissionId);
          const todayStats = state.today.date === today ? state.today : emptyToday();
          const missionClaims = { ...state.missionClaims };
          let xp = state.xp;
          let coins = state.coins;
          let todayXp = todayStats.xp;

          if (mission && !missionClaims[key]) {
            missionClaims[key] = true;
            xp += mission.xp;
            coins += mission.coins;
            todayXp += mission.xp;
          }

          const allDone = Array.from(missionById.keys()).every((id) => missions[`${today}:${id}`]);
          const bonusKey = `${today}:all`;
          if (allDone && !missionClaims[bonusKey]) {
            missionClaims[bonusKey] = true;
            xp += missionBonus.xp;
            coins += missionBonus.coins;
            todayXp += missionBonus.xp;
          }

          return {
            missions,
            missionClaims,
            xp,
            coins,
            today: { ...todayStats, xp: todayXp },
          };
        });
      },

      recordMock: (result) =>
        set((state) => {
          const mockResults = [result, ...state.mockResults].slice(0, 20);
          const memory: PetMemory = {
            id: `mem-mock-${result.id}`,
            key: `mock-${result.id}`,
            kind: "mock",
            text: `Mock done: ${result.score}/${result.maxScore} in ${Math.round(result.durationSec / 60)} min.`,
            at: result.takenAt,
          };
          return {
            mockResults,
            coins: state.coins + Math.max(5, Math.round((result.score / Math.max(1, result.maxScore)) * 25)),
            petBond: Math.min(999, state.petBond + 1),
            petMemories: withMemory(state.petMemories, memory),
            stickers: withUnlockedStickers({
              answered: state.answered,
              streak: state.streak,
              mistakesFixed: state.mistakesFixed,
              mockResults,
              squad: state.squad,
              stickers: state.stickers,
            }),
          };
        }),

      recordBoss: (result) =>
        set((state) => {
          const bossResults = [result, ...state.bossResults].slice(0, 40);
          const memory: PetMemory = {
            id: `mem-boss-${result.id}`,
            key: `boss-${result.id}`,
            kind: "boss",
            text: result.won
              ? `Boss down: ${result.chapter} in ${Math.round(result.durationSec / 60)} min.`
              : `Boss survived: ${result.chapter}. ${result.correct}/${result.total} hits.`,
            at: result.at,
          };
          return {
            bossResults,
            xp: state.xp + (result.won ? 40 : 10),
            coins: state.coins + (result.won ? 20 : 5),
            petBond: Math.min(999, state.petBond + (result.won ? 3 : 1)),
            petMemories: withMemory(state.petMemories, memory),
            stickers: withUnlockedStickers({
              answered: state.answered,
              streak: state.streak,
              mistakesFixed: state.mistakesFixed,
              mockResults: state.mockResults,
              squad: state.squad,
              stickers: state.stickers,
            }),
          };
        }),

      unlockSticker: (id) =>
        set((state) => ({
          stickers: state.stickers.includes(id) ? state.stickers : [...state.stickers, id],
        })),

      createSquad: ({ name, memberName, goal, intent, sessionMinutes, code }) =>
        set((state) => {
          const squad: Squad = {
            name: name.trim() || "The 3AM Club",
            code: code?.trim().toUpperCase() || `MITTAR-${Math.random().toString(36).slice(2, 6).toUpperCase()}`,
            createdAt: new Date().toISOString(),
            goal: Math.max(1, Math.min(10, goal ?? 3)),
            intent: intent?.trim() || "Open study room",
            sessionMinutes: Math.max(15, Math.min(180, sessionMinutes ?? 50)),
            sessionStartedAt: null,
            members: [{ id: "me", name: memberName.trim() || "You", lastCheckIn: null }],
          };
          return {
            squad,
            stickers: withUnlockedStickers({
              answered: state.answered,
              streak: state.streak,
              mistakesFixed: state.mistakesFixed,
              mockResults: state.mockResults,
              squad,
              stickers: state.stickers,
            }),
            squadMessages: [squadWelcomeMessage(squad.code)],
          };
        }),

      joinSquad: ({ code, memberName, details }) =>
        set((state) => {
          const cleanCode = code
            .trim()
            .toUpperCase()
            .replace(/\s+/g, "-")
            .replace(/[^A-Z0-9-]/g, "");
          if (!cleanCode) return state;
          const squad: Squad = {
            name: details?.name.trim() || `ADDA ${cleanCode}`,
            code: cleanCode,
            createdAt: new Date().toISOString(),
            goal: details?.goal ?? 3,
            intent: details?.intent.trim() || "Open study room",
            sessionMinutes: details?.sessionMinutes ?? 50,
            sessionStartedAt: null,
            members: [{ id: "me", name: memberName.trim() || "You", lastCheckIn: null }],
          };
          return {
            squad,
            stickers: withUnlockedStickers({
              answered: state.answered,
              streak: state.streak,
              mistakesFixed: state.mistakesFixed,
              mockResults: state.mockResults,
              squad,
              stickers: state.stickers,
            }),
            squadMessages: [squadWelcomeMessage(squad.code)],
          };
        }),

      addSquadMember: (name) =>
        set((state) => {
          if (!state.squad || state.squad.members.length >= 4) return state;
          return {
            squad: {
              ...state.squad,
              members: [
                ...state.squad.members,
                {
                  id: `m-${Date.now().toString(36)}`,
                  name: name.trim() || `Member ${state.squad.members.length + 1}`,
                  lastCheckIn: null,
                },
              ],
            },
          };
        }),

      removeSquadMember: (memberId) =>
        set((state) =>
          state.squad
            ? {
                squad: {
                  ...state.squad,
                  members: state.squad.members.filter((member) => member.id !== memberId),
                },
              }
            : state,
        ),

      toggleSquadCheckIn: (memberId) =>
        set((state) => {
          if (!state.squad) return state;
          const today = dateKey();
          return {
            squad: {
              ...state.squad,
              members: state.squad.members.map((member) =>
                member.id === memberId
                  ? { ...member, lastCheckIn: member.lastCheckIn === today ? null : today }
                  : member,
              ),
            },
          };
        }),

      updateSquadGoal: (goal) =>
        set((state) =>
          state.squad
            ? { squad: { ...state.squad, goal: Math.max(1, Math.min(10, goal)) } }
            : state,
        ),

      updateSquadIntent: (intent) =>
        set((state) =>
          state.squad
            ? { squad: { ...state.squad, intent: intent.trim().slice(0, 80) || "Open study room" } }
            : state,
        ),

      updateSquadSession: (minutes) =>
        set((state) =>
          state.squad
            ? {
                squad: {
                  ...state.squad,
                  sessionMinutes: Math.max(15, Math.min(180, minutes)),
                  sessionStartedAt: null,
                },
              }
            : state,
        ),

      startSquadSession: () =>
        set((state) =>
          state.squad
            ? { squad: { ...state.squad, sessionStartedAt: new Date().toISOString() } }
            : state,
        ),

      endSquadSession: () =>
        set((state) => (state.squad ? { squad: { ...state.squad, sessionStartedAt: null } } : state)),

      leaveSquad: () => set({ squad: null, squadMessages: [] }),

      sendSquadMessage: (body) =>
        set((state) => {
          const squad = state.squad;
          if (!squad) return state;
          const clean = body.trim().slice(0, 500);
          if (!clean) return state;
          const message: SquadMessage = {
            id: newSquadMessageId(),
            squadCode: squad.code,
            memberId: "me",
            memberName: state.profile?.name?.trim() || "Bhai",
            body: clean,
            at: new Date().toISOString(),
            kind: "text",
          };
          const squadMessages = [
            ...state.squadMessages.filter((item) => item.squadCode === squad.code),
            message,
          ].slice(-200);
          return { squadMessages };
        }),

      receiveSquadMessage: (message) =>
        set((state) => {
          if (!state.squad || message.squadCode !== state.squad.code) return state;
          if (state.squadMessages.some((item) => item.id === message.id)) return state;
          return {
            squadMessages: [...state.squadMessages, message]
              .filter((item) => item.squadCode === state.squad?.code)
              .slice(-200),
          };
        }),

      hydrateSquadMessages: (messages) =>
        set((state) => {
          if (!state.squad) return state;
          const incoming = messages.filter((message) => message.squadCode === state.squad?.code);
          const existing = state.squadMessages.filter((message) => message.squadCode === state.squad?.code);
          const byId = new Map([...existing, ...incoming].map((message) => [message.id, message]));
          return {
            squadMessages: Array.from(byId.values())
              .sort((a, b) => a.at.localeCompare(b.at))
              .slice(-200),
          };
        }),

      clearSquadMessages: () => set({ squadMessages: [] }),

      setPlanner: (planner) =>
        set((state) => ({
          planner,
          stickers: withUnlockedStickers({
            answered: state.answered,
            streak: state.streak,
            mistakesFixed: state.mistakesFixed,
            mockResults: state.mockResults,
            squad: state.squad,
            stickers: state.stickers,
            focusSessions: state.focusSessions,
            notes: state.notes,
            lectures: state.lectures,
            planner,
          }),
        })),

      togglePlanBlock: (dayId, blockId) =>
        set((state) =>
          state.planner
            ? {
                planner: {
                  ...state.planner,
                  days: state.planner.days.map((day) =>
                    day.id === dayId
                      ? {
                          ...day,
                          blocks: day.blocks.map((item) =>
                            item.id === blockId ? { ...item, done: !item.done } : item,
                          ),
                        }
                      : day,
                  ),
                  updatedAt: new Date().toISOString(),
                },
              }
            : state,
        ),

      addPlanBlock: (dayId, block) =>
        set((state) =>
          state.planner
            ? {
                planner: {
                  ...state.planner,
                  source: "manual",
                  days: state.planner.days.map((day) =>
                    day.id === dayId ? { ...day, blocks: [...day.blocks, block] } : day,
                  ),
                  updatedAt: new Date().toISOString(),
                },
              }
            : state,
        ),

      removePlanBlock: (dayId, blockId) =>
        set((state) =>
          state.planner
            ? {
                planner: {
                  ...state.planner,
                  source: "manual",
                  days: state.planner.days.map((day) =>
                    day.id === dayId
                      ? { ...day, blocks: day.blocks.filter((item) => item.id !== blockId) }
                      : day,
                  ),
                  updatedAt: new Date().toISOString(),
                },
              }
            : state,
        ),

      setSyllabusStatus: (key, status) =>
        set((state) => ({ syllabus: { ...state.syllabus, [key]: status } })),

      upsertNote: (note) =>
        set((state) => {
          const exists = state.notes.some((item) => item.id === note.id);
          const notes = exists
            ? state.notes.map((item) => (item.id === note.id ? note : item))
            : [note, ...state.notes];
          return {
            notes,
            stickers: withUnlockedStickers({
              answered: state.answered,
              streak: state.streak,
              mistakesFixed: state.mistakesFixed,
              mockResults: state.mockResults,
              squad: state.squad,
              stickers: state.stickers,
              focusSessions: state.focusSessions,
              notes,
              lectures: state.lectures,
              planner: state.planner,
            }),
          };
        }),

      deleteNote: (id) => set((state) => ({ notes: state.notes.filter((note) => note.id !== id) })),

      recordLecture: (lecture) =>
        set((state) => {
          const existing = state.lectures.find((item) => item.videoId === lecture.videoId);
          const lectures = existing
            ? state.lectures.map((item) => (item.videoId === lecture.videoId ? lecture : item))
            : [lecture, ...state.lectures];
          const newlyCompleted = lecture.completed && !existing?.completed;
          const xpGain = newlyCompleted ? 30 : 0;
          const coinGain = newlyCompleted ? 3 : 0;
          const today = dateKey();
          const todayStats = state.today.date === today ? state.today : emptyToday();
          const memory: PetMemory = {
            id: `mem-lecture-${lecture.videoId}-${lecture.updatedAt.slice(0, 10)}`,
            key: `lecture-${lecture.videoId}-${lecture.updatedAt.slice(0, 10)}`,
            kind: "lecture",
            text: `Watched "${lecture.title}" (${lecture.subject}).`,
            at: lecture.updatedAt,
          };
          return {
            lectures: lectures.slice(0, 60),
            xp: state.xp + xpGain,
            coins: state.coins + coinGain,
            today: { ...todayStats, xp: todayStats.xp + xpGain },
            petBond: Math.min(999, state.petBond + (newlyCompleted ? 1 : 0)),
            petMemories: newlyCompleted ? withMemory(state.petMemories, memory) : state.petMemories,
            stickers: withUnlockedStickers({
              answered: state.answered,
              streak: state.streak,
              mistakesFixed: state.mistakesFixed,
              mockResults: state.mockResults,
              squad: state.squad,
              stickers: state.stickers,
              focusSessions: state.focusSessions,
              notes: state.notes,
              lectures,
              lectureFocusSessions: state.lectureFocusSessions,
              planner: state.planner,
            }),
          };
        }),

      updateLectureProgress: (lecture) =>
        set((state) => {
          const existing = state.lectures.find((item) => item.videoId === lecture.videoId);
          if (!existing) {
            return { lectures: [lecture, ...state.lectures].slice(0, 60) };
          }
          const lectures = state.lectures.map((item) =>
            item.videoId === lecture.videoId
              ? {
                  ...item,
                  title: lecture.title,
                  channel: lecture.channel,
                  subject: lecture.subject,
                  chapter: lecture.chapter ?? item.chapter,
                  watchedSec: Math.max(item.watchedSec, lecture.watchedSec),
                  completed: item.completed || lecture.completed,
                  updatedAt: lecture.updatedAt,
                }
              : item,
          );
          return { lectures };
        }),

      recordFocus: (session) =>
        set((state) => {
          const focusSessions = [session, ...state.focusSessions].slice(0, 100);
          const cometTrail = session.completed && state.ownedUpgrades.includes("pet-comet");
          const earnedXp = session.completed ? Math.round(session.minutes * 2) : 0;
          const today = dateKey();
          const todayStats = state.today.date === today ? state.today : emptyToday();
          const memory: PetMemory = {
            id: `mem-focus-${session.id}`,
            key: `focus-${session.id}`,
            kind: "focus",
            text: cometTrail
              ? `Comet trail lit after ${session.minutes} min focus: ${session.task}`
              : session.completed
                ? `${session.minutes} min focus: ${session.task}`
                : `Tried ${session.minutes} min on ${session.task}. Phir se.`,
            at: new Date().toISOString(),
          };
          return {
            focusSessions,
            xp: state.xp + earnedXp,
            coins: state.coins + (session.completed ? Math.max(2, Math.round(session.minutes / 5)) : 0),
            today: { ...todayStats, xp: todayStats.xp + earnedXp },
            petBond: Math.min(999, state.petBond + (session.completed ? (cometTrail ? 4 : 2) : 0)),
            petMemories: withMemory(state.petMemories, memory),
            stickers: withUnlockedStickers({
              answered: state.answered,
              streak: state.streak,
              mistakesFixed: state.mistakesFixed,
              mockResults: state.mockResults,
              squad: state.squad,
              stickers: state.stickers,
              focusSessions,
              notes: state.notes,
              lectures: state.lectures,
              lectureFocusSessions: state.lectureFocusSessions,
              planner: state.planner,
            }),
          };
        }),

      recordLectureFocus: (session) =>
        set((state) => {
          const lectureFocusSessions = [session, ...state.lectureFocusSessions].slice(0, 40);
          const memory: PetMemory = {
            id: `mem-lecture-focus-${session.id}`,
            key: `lecture-focus-${session.id}`,
            kind: "lecture",
            text:
              session.quizTotal > 0
                ? `${session.focusMinutes} min locked on "${session.title}". Break quiz ${session.quizCorrect}/${session.quizTotal}.`
                : `${session.focusMinutes} min locked on "${session.title}".`,
            at: session.endedAt,
          };
          const earnedXp = session.completed
            ? Math.round(session.focusMinutes * 2) + session.quizCorrect * 10
            : 0;
          const today = dateKey();
          const todayStats = state.today.date === today ? state.today : emptyToday();
          return {
            lectureFocusSessions,
            xp: state.xp + earnedXp,
            today: { ...todayStats, xp: todayStats.xp + earnedXp },
            coins:
              state.coins +
              (session.completed ? Math.max(2, Math.round(session.focusMinutes / 5)) + session.quizCorrect * 2 : 0),
            petBond: Math.min(999, state.petBond + (session.completed ? 3 : 0)),
            petMemories: withMemory(state.petMemories, memory),
            stickers: withUnlockedStickers({
              answered: state.answered,
              streak: state.streak,
              mistakesFixed: state.mistakesFixed,
              mockResults: state.mockResults,
              squad: state.squad,
              stickers: state.stickers,
              focusSessions: state.focusSessions,
              notes: state.notes,
              lectures: state.lectures,
              lectureFocusSessions,
              planner: state.planner,
            }),
          };
        }),

      recordBattle: (battle) =>
        set((state) => ({
          battles: [battle, ...state.battles].slice(0, 50),
          coins: state.coins + (battle.result === "win" ? 10 : 2),
        })),

      addChatMessage: (message) => set((state) => ({ chat: [...state.chat, message].slice(-40) })),

      clearChat: () => set({ chat: [] }),

      playWithPet: (trick) =>
        set((state) => {
          const petBond = Math.min(999, state.petBond + 2);
          const level = Math.floor(petBond / 10);
          const previousLevel = Math.floor(state.petBond / 10);
          if (level <= previousLevel) return { petBond };
          const labels: Record<PetTrick, string> = {
            "high-five": "High five diya. Haath dard kar raha hai.",
            chai: "Chai break enjoy kiya. Ab wapas padhai.",
            study: "Study mode on. Pet bhi baith gaya.",
            dance: "Bhangra practice ho gayi.",
          };
          return {
            petBond,
            petMemories: withMemory(state.petMemories, {
              id: `mem-bond-${level}-${Date.now().toString(36)}`,
              key: `bond-${level}`,
              kind: "bond",
              text: `${labels[trick]} Bond level ${level} unlocked.`,
              at: new Date().toISOString(),
            }),
          };
        }),

      resetAll: () => set({ ...initialData() }),
    }),
    {
      name: "padhle-bhai-v1",
      version: 6,
      migrate: (persistedState) => {
        const persisted = (persistedState ?? {}) as Partial<Store>;
        return {
          ...persisted,
          rating: typeof persisted.rating === "number" ? persisted.rating : 0,
          ownedUpgrades: Array.isArray(persisted.ownedUpgrades) ? persisted.ownedUpgrades : [],
          focusAura: persisted.focusAura ?? "ink",
          spotlightCharges: typeof persisted.spotlightCharges === "number" ? persisted.spotlightCharges : 0,
          spotlight: persisted.spotlight ?? null,
          rewindTokens: typeof persisted.rewindTokens === "number" ? persisted.rewindTokens : 0,
          streakFreezes: typeof persisted.streakFreezes === "number" ? persisted.streakFreezes : 1,
          lastFreezeAt: typeof persisted.lastFreezeAt === "string" ? persisted.lastFreezeAt : null,
          missionClaims:
            persisted.missionClaims && typeof persisted.missionClaims === "object" ? persisted.missionClaims : {},
          squadMessages: Array.isArray(persisted.squadMessages) ? persisted.squadMessages : [],
        } as Store;
      },
    },
  ),
);
