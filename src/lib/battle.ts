import { getSupabase } from "./supabase";

export type BattleStatus = "waiting" | "playing" | "finished";

export type BattleRoom = {
  id: string;
  code: string;
  subject: string;
  host_id: string | null;
  guest_id: string | null;
  host_name: string;
  guest_name: string | null;
  status: BattleStatus;
  question_ids: string[];
  host_score: number;
  guest_score: number;
  host_progress: number;
  guest_progress: number;
  created_at: string;
  updated_at: string;
};

export type RoomResult = { room: BattleRoom; error?: undefined } | { error: string; room?: undefined };

const alphabet = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

export function makeRoomCode() {
  const values = new Uint32Array(6);
  crypto.getRandomValues(values);
  return Array.from(values, (value) => alphabet[value % alphabet.length]).join("");
}

export async function createBattleRoom(input: {
  code: string;
  subject: string;
  hostName: string;
  questionIds: string[];
}): Promise<RoomResult> {
  const supabase = getSupabase();
  if (!supabase) return { error: "Cloud is not configured." };

  const {
    data: { session },
  } = await supabase.auth.getSession();
  if (!session) return { error: "Sign in to play 1v1." };

  const { data, error } = await supabase
    .from("battle_rooms")
    .insert({
      code: input.code,
      subject: input.subject,
      host_id: session.user.id,
      host_name: input.hostName.slice(0, 24),
      question_ids: input.questionIds,
      status: "waiting",
    })
    .select()
    .single();

  if (error) return { error: error.message };
  return { room: data as BattleRoom };
}

export async function joinBattleRoom(code: string, guestName: string): Promise<RoomResult> {
  const supabase = getSupabase();
  if (!supabase) return { error: "Cloud is not configured." };

  const {
    data: { session },
  } = await supabase.auth.getSession();
  if (!session) return { error: "Sign in to join a 1v1." };

  const { data, error } = await supabase
    .rpc("join_battle_room", { p_code: code, p_name: guestName.slice(0, 24) })
    .maybeSingle();

  if (error) {
    if (error.message.includes("not open")) return { error: "This room is full or already started." };
    return { error: error.message };
  }
  if (!data) return { error: "Room not found." };
  return { room: data as BattleRoom };
}

export async function getBattleRoom(code: string): Promise<RoomResult> {
  const supabase = getSupabase();
  if (!supabase) return { error: "Cloud is not configured." };

  const {
    data: { session },
  } = await supabase.auth.getSession();
  if (!session) return { error: "Sign in to open this room." };

  const { data, error } = await supabase.from("battle_rooms").select("*").eq("code", code).maybeSingle();
  if (error) return { error: error.message };
  if (!data) return { error: "Room not found." };
  const room = data as BattleRoom;
  return { room: { ...room, question_ids: Array.isArray(room.question_ids) ? room.question_ids : [] } };
}

export async function updateBattleRoom(code: string, patch: Partial<BattleRoom>): Promise<RoomResult> {
  const supabase = getSupabase();
  if (!supabase) return { error: "Cloud is not configured." };

  const {
    data: { session },
  } = await supabase.auth.getSession();
  if (!session) return { error: "Sign in to update this room." };

  const { data, error } = await supabase
    .from("battle_rooms")
    .update({ ...patch, updated_at: new Date().toISOString() })
    .eq("code", code)
    .select()
    .single();

  if (error) return { error: error.message };
  return { room: data as BattleRoom };
}

export function subscribeBattleRoom(code: string, onChange: (room: BattleRoom) => void) {
  const supabase = getSupabase();
  if (!supabase) return () => undefined;

  const channel = supabase
    .channel(`battle-${code}`)
    .on(
      "postgres_changes",
      { event: "*", schema: "public", table: "battle_rooms", filter: `code=eq.${code}` },
      (payload) => {
        if (payload.new) onChange(payload.new as BattleRoom);
      },
    )
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
}
