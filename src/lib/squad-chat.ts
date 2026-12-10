import { cloudConfigured, getSupabase } from "./supabase";
import type { SquadMessage } from "./types";

type SquadMessageRow = {
  id: string;
  squad_code: string;
  member_id: string;
  member_name: string;
  body: string;
  kind: "text" | "system";
  created_at: string;
};

function fromRow(row: SquadMessageRow): SquadMessage {
  return {
    id: row.id,
    squadCode: row.squad_code,
    memberId: row.member_id,
    memberName: row.member_name,
    body: row.body,
    kind: row.kind,
    at: row.created_at,
  };
}

let guestSession: Promise<string | null> | null = null;
let watchingAuth = false;

function watchAuthState() {
  const supabase = getSupabase();
  if (!supabase || watchingAuth) return;
  watchingAuth = true;
  supabase.auth.onAuthStateChange((event, session) => {
    if (session?.user.id) guestSession = Promise.resolve(session.user.id);
    else if (event === "SIGNED_OUT") guestSession = null;
  });
}

export async function signedInUserId() {
  const supabase = getSupabase();
  if (!supabase) return null;
  watchAuthState();
  const { data } = await supabase.auth.getSession();
  if (data.session?.user.id) return data.session.user.id;
  if (!guestSession) {
    guestSession = supabase.auth
      .signInAnonymously()
      .then(({ data: signed, error }) => {
        if (error) return null;
        return signed.session?.user.id ?? signed.user?.id ?? null;
      })
      .catch(() => null)
      .then((id) => {
        if (!id) guestSession = null;
        return id;
      });
  }
  return guestSession;
}

export async function isRealtimeChatReady() {
  return cloudConfigured && Boolean(await signedInUserId());
}

export async function ensureSquadMember(squadCode: string, memberName: string) {
  const supabase = getSupabase();
  const userId = await signedInUserId();
  if (!supabase || !userId) return false;
  const { error } = await supabase.from("squad_members").insert({
    squad_code: squadCode,
    user_id: userId,
    member_name: memberName.trim().slice(0, 24) || "Bhai",
  });
  if (error && error.code !== "23505") throw error;
  return true;
}

export async function loadSquadMessages(squadCode: string): Promise<SquadMessage[]> {
  const supabase = getSupabase();
  if (!supabase || !(await signedInUserId())) return [];
  const { data, error } = await supabase
    .from("squad_messages")
    .select("id,squad_code,member_id,member_name,body,kind,created_at")
    .eq("squad_code", squadCode)
    .order("created_at", { ascending: true })
    .limit(200);
  if (error) throw error;
  return ((data ?? []) as SquadMessageRow[]).map(fromRow);
}

export function subscribeSquadMessages(squadCode: string, onMessage: (message: SquadMessage) => void) {
  const supabase = getSupabase();
  if (!supabase) return () => undefined;
  const channel = supabase
    .channel(`squad:${squadCode}`)
    .on(
      "postgres_changes",
      {
        event: "INSERT",
        schema: "public",
        table: "squad_messages",
        filter: `squad_code=eq.${squadCode}`,
      },
      (payload) => onMessage(fromRow(payload.new as SquadMessageRow)),
    )
    .subscribe();
  return () => {
    void supabase.removeChannel(channel);
  };
}

export async function sendRealtimeMessage(input: {
  squadCode: string;
  memberName: string;
  body: string;
}) {
  const supabase = getSupabase();
  const userId = await signedInUserId();
  if (!supabase || !userId) throw new Error("Sign in to use the live ADDA.");
  const body = input.body.trim().slice(0, 500);
  if (!body) throw new Error("Message likho.");
  const { error } = await supabase.from("squad_messages").insert({
    squad_code: input.squadCode,
    member_id: userId,
    member_name: input.memberName.trim().slice(0, 24) || "Bhai",
    body,
    kind: "text",
  });
  if (error) throw error;
}
