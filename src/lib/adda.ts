import { getSupabase } from "./supabase";
import { ensureSquadMember, signedInUserId } from "./squad-chat";

export type AddaRoom = {
  code: string;
  name: string;
  intent: string;
  goal: number;
  sessionMinutes: number;
  createdAt: string;
};

type AddaRoomRow = {
  code: string;
  name: string;
  intent: string;
  goal: number;
  session_minutes: number;
  created_at: string;
};

export function normalizeAddaCode(code: string) {
  return code
    .trim()
    .toUpperCase()
    .replace(/\s+/g, "-")
    .replace(/[^A-Z0-9-]/g, "");
}

export function makeAddaCode() {
  return `MITTAR-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
}

function roomFromRow(row: AddaRoomRow): AddaRoom {
  return {
    code: row.code,
    name: row.name,
    intent: row.intent,
    goal: row.goal,
    sessionMinutes: row.session_minutes,
    createdAt: row.created_at,
  };
}

export async function createAddaRoom(input: {
  code: string;
  name: string;
  memberName: string;
  intent: string;
  goal?: number;
  sessionMinutes: number;
}) {
  const supabase = getSupabase();
  const userId = await signedInUserId();
  if (!supabase || !userId) throw new Error("Live invite code ke liye pehle account sync karo.");
  const code = normalizeAddaCode(input.code);
  if (!code) throw new Error("ADDA code nahi bana.");

  const { error } = await supabase.from("adda_rooms").insert({
    code,
    name: input.name.trim().slice(0, 32) || "The 3AM Club",
    intent: input.intent.trim().slice(0, 80),
    goal: input.goal ?? 3,
    session_minutes: input.sessionMinutes,
    created_by: userId,
  });
  if (error && error.code !== "23505") throw error;
  await ensureSquadMember(code, input.memberName);
  return code;
}

export async function loadAddaRoom(code: string) {
  const supabase = getSupabase();
  if (!supabase) throw new Error("Cloud sync available nahi hai.");
  const cleanCode = normalizeAddaCode(code);
  if (!cleanCode) throw new Error("Invite code daalo.");
  const { data, error } = await supabase
    .from("adda_rooms")
    .select("code,name,intent,goal,session_minutes,created_at")
    .eq("code", cleanCode)
    .maybeSingle();
  if (error) throw error;
  return data ? roomFromRow(data as AddaRoomRow) : null;
}

export async function joinAddaRoom(code: string, memberName: string) {
  const supabase = getSupabase();
  const userId = await signedInUserId();
  if (!supabase || !userId) throw new Error("Live invite code ke liye pehle account sync karo.");
  const room = await loadAddaRoom(code);
  if (!room) throw new Error("Ye ADDA code nahi mila. Code check kar ke dobara try karo.");
  await ensureSquadMember(room.code, memberName);
  return room;
}

export function addaInviteLink(code: string) {
  if (typeof window === "undefined") return `/app/adda?code=${encodeURIComponent(code)}`;
  return `${window.location.origin}/app/adda?code=${encodeURIComponent(code)}`;
}
