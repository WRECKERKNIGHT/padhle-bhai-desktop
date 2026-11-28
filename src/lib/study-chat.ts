import { cloudConfigured, getSupabase } from "./supabase";
import { signedInUserId } from "./squad-chat";

export type ChatKind = "text" | "doubt" | "win" | "poll" | "focus" | "snap" | "system";
export type ChatStatus = "online" | "focus" | "away";

export type ChatMeta = {
  minutes?: number;
  options?: string[];
  streak?: number;
};

export type ChatMessage = {
  id: string;
  roomSlug: string;
  userId: string;
  authorName: string;
  body: string;
  kind: ChatKind;
  meta: ChatMeta;
  createdAt: string;
  expiresAt: string | null;
};

export type ChatReaction = {
  id: string;
  messageId: string;
  userId: string;
  emoji: string;
};

export type ChatPresence = {
  userId: string;
  roomSlug: string;
  authorName: string;
  status: ChatStatus;
  lastSeen: string;
};

export const chatRooms = [
  { slug: "general", label: "general", emoji: "🏠", hint: "Random baat, sab safe" },
  { slug: "doubt-blast", label: "doubt-blast", emoji: "🧠", hint: "Ek doubt, turant help" },
  { slug: "jee", label: "jee", emoji: "⚡", hint: "PCM war stories" },
  { slug: "neet", label: "neet", emoji: "🩺", hint: "Bio ke bhed bhav nahi" },
  { slug: "cbse", label: "cbse", emoji: "📚", hint: "Boards + stream plans" },
  { slug: "night-shift", label: "night-shift", emoji: "🌙", hint: "1 AM wale sache bhai" },
] as const;

export const chatReactions = ["🔥", "🧠", "💀", "👏", "📚", "⚡"] as const;

type ChatMessageRow = {
  id: string;
  room_slug: string;
  user_id: string;
  author_name: string;
  body: string;
  kind: ChatKind;
  meta: ChatMeta | null;
  expires_at: string | null;
  created_at: string;
};

type ChatReactionRow = {
  id: string;
  message_id: string;
  user_id: string;
  emoji: string;
};

type ChatPresenceRow = {
  user_id: string;
  room_slug: string;
  author_name: string;
  status: ChatStatus;
  last_seen: string;
};

function messageFromRow(row: ChatMessageRow): ChatMessage {
  return {
    id: row.id,
    roomSlug: row.room_slug,
    userId: row.user_id,
    authorName: row.author_name,
    body: row.body,
    kind: row.kind,
    meta: row.meta ?? {},
    createdAt: row.created_at,
    expiresAt: row.expires_at,
  };
}

function reactionFromRow(row: ChatReactionRow): ChatReaction {
  return { id: row.id, messageId: row.message_id, userId: row.user_id, emoji: row.emoji };
}

function presenceFromRow(row: ChatPresenceRow): ChatPresence {
  return {
    userId: row.user_id,
    roomSlug: row.room_slug,
    authorName: row.author_name,
    status: row.status,
    lastSeen: row.last_seen,
  };
}

function notExpired(message: ChatMessage) {
  return !message.expiresAt || new Date(message.expiresAt).getTime() > Date.now();
}

export async function isStudyChatReady() {
  return cloudConfigured && Boolean(await signedInUserId());
}

export async function loadChatMessages(roomSlug: string) {
  const supabase = getSupabase();
  if (!supabase || !(await signedInUserId())) return [];
  const { data, error } = await supabase
    .from("chat_messages")
    .select("id,room_slug,user_id,author_name,body,kind,meta,expires_at,created_at")
    .eq("room_slug", roomSlug)
    .order("created_at", { ascending: false })
    .limit(200);
  if (error) throw error;
  return ((data ?? []) as ChatMessageRow[]).map(messageFromRow).filter(notExpired).reverse();
}

export function subscribeChatMessages(roomSlug: string, onMessage: (message: ChatMessage) => void) {
  const supabase = getSupabase();
  if (!supabase) return () => undefined;
  const channel = supabase
    .channel(`study-chat:${roomSlug}`)
    .on(
      "postgres_changes",
      {
        event: "INSERT",
        schema: "public",
        table: "chat_messages",
        filter: `room_slug=eq.${roomSlug}`,
      },
      (payload) => {
        const message = messageFromRow(payload.new as ChatMessageRow);
        if (notExpired(message)) onMessage(message);
      },
    )
    .subscribe();
  return () => {
    void supabase.removeChannel(channel);
  };
}

export async function sendChatMessage(input: {
  roomSlug: string;
  authorName: string;
  body: string;
  kind?: ChatKind;
  meta?: ChatMeta;
  expiresAt?: string | null;
}) {
  const supabase = getSupabase();
  const userId = await signedInUserId();
  if (!supabase || !userId) throw new Error("Chat ke liye login karo.");
  const body = input.body.trim().slice(0, 600);
  if (!body) throw new Error("Message likho.");
  const { data, error } = await supabase
    .from("chat_messages")
    .insert({
      room_slug: input.roomSlug,
      user_id: userId,
      author_name: input.authorName.trim().slice(0, 24) || "Bhai",
      body,
      kind: input.kind ?? "text",
      meta: input.meta ?? {},
      expires_at: input.expiresAt ?? null,
    })
    .select("id,room_slug,user_id,author_name,body,kind,meta,expires_at,created_at")
    .single();
  if (error) throw error;
  return messageFromRow(data as ChatMessageRow);
}

export async function deleteChatMessage(messageId: string) {
  const supabase = getSupabase();
  if (!supabase) return;
  const { error } = await supabase.from("chat_messages").delete().eq("id", messageId);
  if (error) throw error;
}

export async function loadChatReactions() {
  const supabase = getSupabase();
  if (!supabase || !(await signedInUserId())) return [];
  const { data, error } = await supabase
    .from("chat_reactions")
    .select("id,message_id,user_id,emoji")
    .limit(1000);
  if (error) throw error;
  return ((data ?? []) as ChatReactionRow[]).map(reactionFromRow);
}

export function subscribeChatReactions(onChange: (reaction: ChatReaction) => void) {
  const supabase = getSupabase();
  if (!supabase) return () => undefined;
  const channel = supabase
    .channel("study-chat:reactions")
    .on(
      "postgres_changes",
      { event: "*", schema: "public", table: "chat_reactions" },
      (payload) => {
        const row = payload.new as Partial<ChatReactionRow> | null;
        if (row?.id && row.message_id && row.user_id && row.emoji) onChange(reactionFromRow(row as ChatReactionRow));
      },
    )
    .subscribe();
  return () => {
    void supabase.removeChannel(channel);
  };
}

export async function toggleChatReaction(messageId: string, emoji: string) {
  const supabase = getSupabase();
  const userId = await signedInUserId();
  if (!supabase || !userId) throw new Error("React karne ke liye login karo.");
  const { data: existing, error: findError } = await supabase
    .from("chat_reactions")
    .select("id")
    .eq("message_id", messageId)
    .eq("user_id", userId)
    .eq("emoji", emoji)
    .maybeSingle();
  if (findError) throw findError;
  if (existing) {
    const { error } = await supabase.from("chat_reactions").delete().eq("id", existing.id);
    if (error) throw error;
    return false;
  }
  const { error } = await supabase
    .from("chat_reactions")
    .insert({ message_id: messageId, user_id: userId, emoji });
  if (error && error.code !== "23505") throw error;
  return true;
}

export async function loadChatPresence(roomSlug: string) {
  const supabase = getSupabase();
  if (!supabase || !(await signedInUserId())) return [];
  const { data, error } = await supabase
    .from("chat_presence")
    .select("user_id,room_slug,author_name,status,last_seen")
    .eq("room_slug", roomSlug)
    .gte("last_seen", new Date(Date.now() - 120_000).toISOString())
    .order("last_seen", { ascending: false })
    .limit(40);
  if (error) throw error;
  return ((data ?? []) as ChatPresenceRow[]).map(presenceFromRow);
}

export function subscribeChatPresence(roomSlug: string, onChange: (presence: ChatPresence) => void) {
  const supabase = getSupabase();
  if (!supabase) return () => undefined;
  const channel = supabase
    .channel(`study-chat:presence:${roomSlug}`)
    .on(
      "postgres_changes",
      { event: "*", schema: "public", table: "chat_presence", filter: `room_slug=eq.${roomSlug}` },
      (payload) => {
        const row = payload.new as Partial<ChatPresenceRow> | null;
        if (row?.user_id && row.room_slug && row.author_name && row.status && row.last_seen) {
          onChange(presenceFromRow(row as ChatPresenceRow));
        }
      },
    )
    .subscribe();
  return () => {
    void supabase.removeChannel(channel);
  };
}

export async function touchChatPresence(input: {
  roomSlug: string;
  authorName: string;
  status: ChatStatus;
}) {
  const supabase = getSupabase();
  const userId = await signedInUserId();
  if (!supabase || !userId) return;
  const { error } = await supabase.from("chat_presence").upsert(
    {
      user_id: userId,
      room_slug: input.roomSlug,
      author_name: input.authorName.trim().slice(0, 24) || "Bhai",
      status: input.status,
      last_seen: new Date().toISOString(),
    },
    { onConflict: "user_id" },
  );
  if (error) throw error;
}
