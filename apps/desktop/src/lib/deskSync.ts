import type { DeskSnapshot } from "../state/useStudyDesk";
import { getSupabase } from "./supabase";
import type { Profile } from "./types";

type AppKey = "web" | "desktop" | "mobile";

export type DeskEnvelope = {
  schema: "padhle-v2";
  meta: Partial<Record<AppKey, number>>;
  web?: unknown;
  desktop?: DeskSnapshot;
  mobile?: unknown;
};

type DeskCloudRecord = {
  envelope: DeskEnvelope;
  updatedAt: string | null;
};

function timestamp(value: unknown) {
  return typeof value === "number" && Number.isFinite(value) ? value : 0;
}

function normalizeEnvelope(progress: unknown, updatedAt: string | null): DeskEnvelope {
  if (progress && typeof progress === "object" && (progress as DeskEnvelope).schema === "padhle-v2") {
    const value = progress as DeskEnvelope;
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
    meta: { desktop: Number.isFinite(parsed) ? parsed : 0 },
    web: progress,
  };
}

function isProfile(value: unknown): value is Profile {
  if (!value || typeof value !== "object") return false;
  const profile = value as Partial<Profile>;
  return (
    typeof profile.name === "string" &&
    typeof profile.exam === "string" &&
    typeof profile.klass === "string" &&
    typeof profile.level === "string" &&
    typeof profile.targetDate === "string" &&
    Array.isArray(profile.weakSubjects)
  );
}

export function isDeskSnapshot(value: unknown): value is DeskSnapshot {
  if (!value || typeof value !== "object") return false;
  const snapshot = value as Partial<DeskSnapshot>;
  return (
    ("profile" in snapshot && (snapshot.profile === null || isProfile(snapshot.profile))) &&
    ("planner" in snapshot && (snapshot.planner === null || (typeof snapshot.planner === "object" && Array.isArray(snapshot.planner.days)))) &&
    Array.isArray(snapshot.notes) &&
    typeof snapshot.focusMinutes === "number" &&
    typeof snapshot.practiceSessions === "number"
  );
}

async function getDeskCloudProgress(userId: string): Promise<DeskCloudRecord | null> {
  const supabase = getSupabase();
  if (!supabase) throw new Error("Cloud sync is not configured.");
  const { data, error } = await supabase
    .from("profiles")
    .select("progress, updated_at")
    .eq("id", userId)
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) return null;
  const updatedAt = typeof data.updated_at === "string" ? data.updated_at : null;
  return { envelope: normalizeEnvelope(data.progress, updatedAt), updatedAt };
}

export async function pushDeskProgress(userId: string, snapshot: DeskSnapshot, envelope?: DeskEnvelope) {
  const supabase = getSupabase();
  if (!supabase) throw new Error("Cloud sync is not configured.");
  const current = envelope ?? (await getDeskCloudProgress(userId))?.envelope;
  const stamp = Date.now();
  const nextEnvelope: DeskEnvelope = {
    ...(current ?? {}),
    schema: "padhle-v2",
    meta: { ...(current?.meta ?? {}), desktop: stamp },
    desktop: { ...snapshot, updatedAt: stamp },
  };
  const { error } = await supabase.from("profiles").upsert({
    id: userId,
    display_name: snapshot.profile?.name ?? "Bhai",
    class: snapshot.profile?.klass ?? null,
    target_exam: snapshot.profile?.exam ?? "jee-main",
    prep_level: snapshot.profile?.level ?? null,
    progress: nextEnvelope,
    updated_at: new Date(stamp).toISOString(),
  });
  if (error) throw new Error(error.message);
}

export async function reconcileDeskProgress(userId: string, local: DeskSnapshot, localUpdatedAt: number) {
  const cloud = await getDeskCloudProgress(userId);
  const remote = cloud?.envelope.desktop;
  if (!cloud || !isDeskSnapshot(remote)) {
    await pushDeskProgress(userId, local, cloud?.envelope);
    return { action: "pushed-local" as const };
  }

  const parsed = cloud.updatedAt ? Date.parse(cloud.updatedAt) : NaN;
  const fallback = Number.isFinite(parsed) ? parsed : 0;
  const cloudUpdatedAt = timestamp(cloud.envelope.meta.desktop) || fallback;
  if (localUpdatedAt > cloudUpdatedAt) {
    await pushDeskProgress(userId, local, cloud.envelope);
    return { action: "pushed-local" as const };
  }

  return { action: "restored-cloud" as const, snapshot: remote };
}
