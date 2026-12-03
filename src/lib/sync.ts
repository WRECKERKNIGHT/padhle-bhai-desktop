import { getSupabase } from "./supabase";
import type { StickerId } from "./stickers";
import { useStore } from "./store";
import type { FocusAura, UpgradeId } from "./upgrades";
import type {
  AnswerLogEntry,
  AttemptStat,
  BattleRecord,
  BossResult,
  ChatMessage,
  FocusSession,
  LectureFocusSession,
  LectureProgress,
  MockResult,
  Note,
  PetAccessory,
  PetColor,
  PetKind,
  PetMemory,
  Planner,
  Profile,
  Squad,
  SyllabusStatus,
} from "./types";

type TodaySnapshot = {
  date: string;
  answered: number;
  correct: number;
  xp: number;
};

export type ProgressSnapshot = {
  profile: Profile | null;
  xp: number;
  coins: number;
  rating: number;
  ownedUpgrades: UpgradeId[];
  focusAura: FocusAura;
  spotlightCharges: number;
  spotlight: { topic: string; uses: number; at: string } | null;
  rewindTokens: number;
  streak: number;
  bestStreak: number;
  streakFreezes?: number;
  lastFreezeAt?: string | null;
  lastActive: string | null;
  answered: number;
  correct: number;
  today: TodaySnapshot;
  mistakes: string[];
  fixes: Record<string, number>;
  mistakesFixed: number;
  attempts: Record<string, AttemptStat>;
  answerLog: AnswerLogEntry[];
  missions: Record<string, boolean>;
  missionClaims?: Record<string, boolean>;
  mockResults: MockResult[];
  bossResults: BossResult[];
  stickers: StickerId[];
  squad: Squad | null;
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
};

export type AppKey = "web" | "desktop" | "mobile";

export type CloudEnvelope = {
  schema: "padhle-v2";
  meta: Partial<Record<AppKey, number>>;
  web?: Partial<ProgressSnapshot>;
  desktop?: unknown;
  mobile?: unknown;
};

export type CloudProgressRecord = {
  progress: Partial<ProgressSnapshot>;
  envelope: CloudEnvelope;
  updatedAt: string | null;
  friendCode: string | null;
  displayName: string | null;
  klass: string | null;
  targetExam: string | null;
  attemptYear: string | null;
  prepLevel: string | null;
  petName: string | null;
  petColor: string | null;
  petKind: string | null;
  petAccessory: string | null;
  targetPercentile: string | null;
};

function timestamp(value: unknown) {
  if (typeof value !== "number" || !Number.isFinite(value)) return 0;
  return value;
}

function normalizeEnvelope(progress: unknown, updatedAt: string | null): CloudEnvelope {
  if (progress && typeof progress === "object" && (progress as CloudEnvelope).schema === "padhle-v2") {
    const value = progress as CloudEnvelope;
    return {
      schema: "padhle-v2",
      meta: value.meta ?? {},
      web: value.web,
      desktop: value.desktop,
      mobile: value.mobile,
    };
  }
  const parsed = updatedAt ? Date.parse(updatedAt) : NaN;
  return {
    schema: "padhle-v2",
    meta: { web: Number.isFinite(parsed) ? parsed : 0 },
    web: (progress ?? {}) as Partial<ProgressSnapshot>,
  };
}

export function snapshotFromStore(): ProgressSnapshot {
  const state = useStore.getState();
  return {
    profile: state.profile,
    xp: state.xp,
    coins: state.coins,
    rating: state.rating,
    ownedUpgrades: state.ownedUpgrades,
    focusAura: state.focusAura,
    spotlightCharges: state.spotlightCharges,
    spotlight: state.spotlight,
    rewindTokens: state.rewindTokens,
    streak: state.streak,
    bestStreak: state.bestStreak,
    streakFreezes: state.streakFreezes,
    lastFreezeAt: state.lastFreezeAt,
    lastActive: state.lastActive,
    answered: state.answered,
    correct: state.correct,
    today: state.today,
    mistakes: state.mistakes,
    fixes: state.fixes,
    mistakesFixed: state.mistakesFixed,
    attempts: state.attempts,
    answerLog: state.answerLog,
    missions: state.missions,
    missionClaims: state.missionClaims,
    mockResults: state.mockResults,
    bossResults: state.bossResults,
    stickers: state.stickers,
    squad: state.squad,
    planner: state.planner,
    syllabus: state.syllabus,
    notes: state.notes,
    lectures: state.lectures,
    focusSessions: state.focusSessions,
    lectureFocusSessions: state.lectureFocusSessions,
    battles: state.battles,
    chat: state.chat,
    petBond: state.petBond,
    petMemories: state.petMemories,
    tourSeenAt: state.tourSeenAt,
  };
}

function profileRow(snapshot: ProgressSnapshot, envelope?: CloudEnvelope) {
  const stamp = Date.now();
  const nextEnvelope: CloudEnvelope = {
    ...(envelope ?? {}),
    schema: "padhle-v2",
    meta: { ...(envelope?.meta ?? {}), web: stamp },
    web: snapshot,
  };
  return {
    display_name: snapshot.profile?.name ?? "Bhai",
    class: snapshot.profile?.klass ?? null,
    target_exam: snapshot.profile?.exam ?? "jee-main",
    attempt_year: snapshot.profile?.attemptYear ?? null,
    prep_level: snapshot.profile?.level ?? null,
    pet_name: snapshot.profile?.petName ?? "Bhai",
    pet_color: snapshot.profile?.petColor ?? "lime",
    pet_kind: snapshot.profile?.petKind ?? "blob",
    pet_accessory: snapshot.profile?.petAccessory ?? "auto",
    target_percentile: snapshot.profile?.targetPercentile ?? null,
    xp: snapshot.xp,
    coins: snapshot.coins,
    streak: snapshot.streak,
    best_streak: snapshot.bestStreak,
    last_active: snapshot.lastActive,
    progress: nextEnvelope,
    updated_at: new Date(stamp).toISOString(),
  };
}

export async function pushProgress(userId: string) {
  const supabase = getSupabase();
  if (!supabase) throw new Error("Cloud sync is not configured.");
  const current = await getCloudProgress(userId);
  const { error } = await supabase
    .from("profiles")
    .upsert({ id: userId, ...profileRow(snapshotFromStore(), current?.envelope) });
  if (error) throw new Error(error.message);
}

export function applySnapshot(snapshot: Partial<ProgressSnapshot>, profileOverride?: Profile | null) {
  useStore.setState({
    profile: profileOverride !== undefined ? profileOverride : snapshot.profile ?? null,
    xp: snapshot.xp ?? 0,
    coins: snapshot.coins ?? 0,
    rating: snapshot.rating ?? 0,
    ownedUpgrades: snapshot.ownedUpgrades ?? [],
    focusAura: snapshot.focusAura ?? "ink",
    spotlightCharges: snapshot.spotlightCharges ?? 0,
    spotlight: snapshot.spotlight ?? null,
    rewindTokens: snapshot.rewindTokens ?? 0,
    streak: snapshot.streak ?? 0,
    bestStreak: snapshot.bestStreak ?? 0,
    streakFreezes: snapshot.streakFreezes ?? 1,
    lastFreezeAt: snapshot.lastFreezeAt ?? null,
    lastActive: snapshot.lastActive ?? null,
    answered: snapshot.answered ?? 0,
    correct: snapshot.correct ?? 0,
    today: snapshot.today ?? { date: new Date().toLocaleDateString("en-CA"), answered: 0, correct: 0, xp: 0 },
    mistakes: snapshot.mistakes ?? [],
    fixes: snapshot.fixes ?? {},
    mistakesFixed: snapshot.mistakesFixed ?? 0,
    attempts: snapshot.attempts ?? {},
    answerLog: snapshot.answerLog ?? [],
    missions: snapshot.missions ?? {},
    missionClaims: snapshot.missionClaims ?? {},
    mockResults: snapshot.mockResults ?? [],
    bossResults: snapshot.bossResults ?? [],
    stickers: snapshot.stickers ?? [],
    squad: snapshot.squad ?? null,
    planner: snapshot.planner ?? null,
    syllabus: snapshot.syllabus ?? {},
    notes: snapshot.notes ?? [],
    lectures: snapshot.lectures ?? [],
    focusSessions: snapshot.focusSessions ?? [],
    lectureFocusSessions: snapshot.lectureFocusSessions ?? [],
    battles: snapshot.battles ?? [],
    chat: snapshot.chat ?? [],
    petBond: snapshot.petBond ?? 0,
    petMemories: snapshot.petMemories ?? [],
    tourSeenAt: snapshot.tourSeenAt ?? null,
  });
}

export function restoreCloudProgress(record: CloudProgressRecord) {
  const snapshot = record.progress;
  const colors: PetColor[] = ["lime", "tangerine", "butter"];
  const storedColor = (record.petColor ?? snapshot.profile?.petColor) as PetColor;
  const petColor = colors.includes(storedColor) ? storedColor : "lime";
  const kinds: PetKind[] = ["blob", "bot", "ghost", "sprout", "comet", "star"];
  const storedKind = (record.petKind ?? snapshot.profile?.petKind) as PetKind;
  const petKind = kinds.includes(storedKind) ? storedKind : "blob";
  const accessories: PetAccessory[] = [
    "auto",
    "none",
    "shades",
    "crown",
    "headphones",
    "party",
    "halo",
    "aura",
  ];
  const storedAccessory = (record.petAccessory ?? snapshot.profile?.petAccessory) as PetAccessory;
  const petAccessory = accessories.includes(storedAccessory) ? storedAccessory : "auto";
  const storedProfile = (snapshot.profile ?? {}) as Partial<Profile>;
  const profile: Profile = {
    ...storedProfile,
    name: record.displayName ?? storedProfile.name ?? "Bhai",
    klass: record.klass ?? storedProfile.klass ?? "Class 12",
    exam: record.targetExam ?? storedProfile.exam ?? "jee-main",
    attemptYear: record.attemptYear ?? storedProfile.attemptYear ?? "2027",
    targetPercentile: record.targetPercentile ?? storedProfile.targetPercentile,
    level: record.prepLevel ?? storedProfile.level ?? "Just starting",
    petName: record.petName ?? storedProfile.petName ?? "Bhai",
    petColor,
    petKind,
    petAccessory,
    friendCode: record.friendCode ?? storedProfile.friendCode,
  };

  applySnapshot(snapshot, profile);
}

export async function getCloudProgress(userId: string) {
  const supabase = getSupabase();
  if (!supabase) throw new Error("Cloud sync is not configured.");
  const { data, error } = await supabase
    .from("profiles")
    .select(
      "progress, updated_at, friend_code, display_name, class, target_exam, attempt_year, prep_level, pet_name, pet_color, pet_kind, pet_accessory, target_percentile",
    )
    .eq("id", userId)
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) return null;
  const text = (value: unknown) => (typeof value === "string" ? value : null);
  const updatedAt = text(data.updated_at);
  const envelope = normalizeEnvelope(data.progress, updatedAt);
  return {
    progress: (envelope.web ?? {}) as Partial<ProgressSnapshot>,
    envelope,
    updatedAt,
    friendCode: text(data.friend_code),
    displayName: text(data.display_name),
    klass: text(data.class),
    targetExam: text(data.target_exam),
    attemptYear: text(data.attempt_year),
    prepLevel: text(data.prep_level),
    petName: text(data.pet_name),
    petColor: text(data.pet_color),
    petKind: text(data.pet_kind),
    petAccessory: text(data.pet_accessory),
    targetPercentile: text(data.target_percentile),
  } satisfies CloudProgressRecord;
}

export function hasCloudProgress(record: CloudProgressRecord | null) {
  return Boolean(record && Object.keys(record.envelope.web ?? record.progress ?? {}).length > 0);
}

export async function pullProgress(userId: string) {
  const record = await getCloudProgress(userId);
  if (!hasCloudProgress(record) || !record) throw new Error("No cloud save found for this account yet.");
  restoreCloudProgress(record);
}

export async function reconcileProgress(userId: string, localUpdatedAt: number) {
  const cloud = await getCloudProgress(userId);
  if (!hasCloudProgress(cloud) || !cloud) {
    await pushProgress(userId);
    return "pushed-local" as const;
  }

  const parsed = cloud.updatedAt ? Date.parse(cloud.updatedAt) : 0;
  const fallback = Number.isFinite(parsed) ? parsed : 0;
  const cloudUpdatedAt = cloud.envelope.meta.web || fallback;
  if (localUpdatedAt > timestamp(cloudUpdatedAt)) {
    await pushProgress(userId);
    return "pushed-local" as const;
  }

  restoreCloudProgress(cloud);
  return "restored-cloud" as const;
}
