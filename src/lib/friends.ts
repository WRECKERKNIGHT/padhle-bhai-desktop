import type { Profile } from "./types";
import { cloudConfigured, getSupabase } from "./supabase";
import { signedInUserId } from "./squad-chat";

export type FriendStatus = "online" | "focus" | "away" | "offline";

export type FriendProfile = {
  id: string;
  name: string;
  exam: string;
  level: string;
  friendCode: string;
  avatar?: string;
  banner?: Profile["banner"];
  equippedEffect?: Profile["equippedEffect"];
  status?: string;
};

export type Friend = {
  id: string;
  profile: FriendProfile;
  status: FriendStatus;
  detail: string;
  lastSeen: string;
};

export type FriendRequest = {
  id: string;
  profile: FriendProfile;
  direction: "incoming" | "outgoing";
  createdAt: string;
};

export type FriendsData = {
  myCode: string;
  friends: Friend[];
  incoming: FriendRequest[];
  outgoing: FriendRequest[];
};

type ProfileRow = {
  id: string;
  display_name: string;
  target_exam: string;
  prep_level: string | null;
  friend_code: string | null;
  progress: { profile?: Partial<Profile> } | null;
};

type PresenceRow = {
  user_id: string;
  status: FriendStatus;
  detail: string | null;
  last_seen: string;
};

type FriendRow = { friend_id: string; created_at: string };

type RequestRow = {
  id: string;
  from_user_id: string;
  to_user_id: string;
  status: string;
  created_at: string;
};

export async function isFriendsReady() {
  return cloudConfigured && Boolean(await signedInUserId());
}

function profileFromRow(row: ProfileRow): FriendProfile {
  const stored = row.progress?.profile ?? {};
  return {
    id: row.id,
    name: row.display_name || "Bhai",
    exam: row.target_exam || "jee-main",
    level: row.prep_level || "Just starting",
    friendCode: row.friend_code || "",
    avatar: stored.avatar,
    banner: stored.banner,
    equippedEffect: stored.equippedEffect,
    status: stored.status,
  };
}

function statusFromRow(row: PresenceRow | undefined): { status: FriendStatus; detail: string } {
  if (!row) return { status: "offline", detail: "Offline" };
  const fresh = Date.now() - new Date(row.last_seen).getTime() < 180_000;
  if (!fresh || row.status === "offline") return { status: "offline", detail: "Offline" };
  const detail = row.detail?.trim();
  return { status: row.status, detail: detail || (row.status === "focus" ? "In focus mode" : "Online") };
}

export async function loadFriends(): Promise<FriendsData> {
  const supabase = getSupabase();
  const userId = await signedInUserId();
  if (!supabase || !userId) throw new Error("Friends ke liye login karo.");

  const { data: friendRows, error: friendError } = await supabase
    .from("friends")
    .select("friend_id,created_at")
    .eq("user_id", userId);
  if (friendError) throw friendError;

  const { data: requestRows, error: requestError } = await supabase
    .from("friend_requests")
    .select("id,from_user_id,to_user_id,status,created_at")
    .eq("status", "pending")
    .or(`from_user_id.eq.${userId},to_user_id.eq.${userId}`);
  if (requestError) throw requestError;

  const friends = (friendRows ?? []) as FriendRow[];
  const requests = (requestRows ?? []) as RequestRow[];
  const friendIds = friends.map((row) => row.friend_id);
  const ids = new Set<string>([userId, ...friendIds]);
  requests.forEach((row) => {
    ids.add(row.from_user_id);
    ids.add(row.to_user_id);
  });

  let profiles: ProfileRow[] = [];
  if (ids.size) {
    const { data, error } = await supabase
      .from("profiles")
      .select("id,display_name,target_exam,prep_level,friend_code,progress")
      .in("id", [...ids]);
    if (error) throw error;
    profiles = (data ?? []) as ProfileRow[];
  }

  let presence: PresenceRow[] = [];
  if (friendIds.length) {
    const { data, error } = await supabase
      .from("friend_presence")
      .select("user_id,status,detail,last_seen")
      .in("user_id", friendIds);
    if (error) throw error;
    presence = (data ?? []) as PresenceRow[];
  }

  const profileMap = new Map(profiles.map((row) => [row.id, profileFromRow(row)]));
  const presenceMap = new Map(presence.map((row) => [row.user_id, row]));
  const friendList: Friend[] = [];
  const incoming: FriendRequest[] = [];
  const outgoing: FriendRequest[] = [];

  friends.forEach((row) => {
    const profile = profileMap.get(row.friend_id);
    if (!profile) return;
    const current = statusFromRow(presenceMap.get(row.friend_id));
    friendList.push({
      id: row.friend_id,
      profile,
      status: current.status,
      detail: current.detail,
      lastSeen: row.created_at,
    });
  });

  requests.forEach((row) => {
    if (row.to_user_id === userId) {
      const profile = profileMap.get(row.from_user_id);
      if (profile) incoming.push({ id: row.id, profile, direction: "incoming", createdAt: row.created_at });
    }
    if (row.from_user_id === userId) {
      const profile = profileMap.get(row.to_user_id);
      if (profile) outgoing.push({ id: row.id, profile, direction: "outgoing", createdAt: row.created_at });
    }
  });

  return {
    myCode: profileMap.get(userId)?.friendCode ?? "",
    friends: friendList,
    incoming,
    outgoing,
  };
}

export function subscribeFriends(onChange: () => void) {
  const supabase = getSupabase();
  if (!supabase) return () => undefined;
  const channel = supabase
    .channel("friends:lifecycle")
    .on("postgres_changes", { event: "*", schema: "public", table: "friends" }, onChange)
    .on("postgres_changes", { event: "*", schema: "public", table: "friend_requests" }, onChange)
    .on("postgres_changes", { event: "*", schema: "public", table: "friend_presence" }, onChange)
    .on("postgres_changes", { event: "UPDATE", schema: "public", table: "profiles" }, onChange)
    .subscribe();
  return () => {
    void supabase.removeChannel(channel);
  };
}

export async function sendFriendRequestByCode(code: string) {
  const supabase = getSupabase();
  const userId = await signedInUserId();
  if (!supabase || !userId) throw new Error("Friends ke liye login karo.");
  const cleanCode = code.trim().toUpperCase();
  if (!cleanCode) throw new Error("Friend code daalo.");

  const { data, error } = await supabase.rpc("find_profile_by_friend_code", { code: cleanCode });
  if (error) throw error;
  const result = (Array.isArray(data) ? data[0] : data) as { id: string; display_name: string } | null;
  if (!result) throw new Error("Ye code kisi se match nahi hua.");
  if (result.id === userId) throw new Error("Khud ke saath friend? Thoda nahi.");

  const { error: insertError } = await supabase
    .from("friend_requests")
    .insert({ from_user_id: userId, to_user_id: result.id });
  if (insertError && insertError.code !== "23505") throw insertError;
  return result.display_name || "Bhai";
}

export async function acceptFriendRequest(requestId: string) {
  const supabase = getSupabase();
  if (!supabase) throw new Error("Cloud sync available nahi hai.");
  const { data, error } = await supabase.rpc("accept_friend_request", { request_id: requestId });
  if (error) throw error;
  if (!data) throw new Error("Request accept nahi hua.");
}

export async function declineFriendRequest(requestId: string) {
  const supabase = getSupabase();
  if (!supabase) throw new Error("Cloud sync available nahi hai.");
  const { error } = await supabase
    .from("friend_requests")
    .update({ status: "declined" })
    .eq("id", requestId);
  if (error) throw error;
}

export async function cancelFriendRequest(requestId: string) {
  const supabase = getSupabase();
  if (!supabase) throw new Error("Cloud sync available nahi hai.");
  const { error } = await supabase.from("friend_requests").delete().eq("id", requestId);
  if (error) throw error;
}

export async function removeFriend(friendId: string) {
  const supabase = getSupabase();
  if (!supabase) throw new Error("Cloud sync available nahi hai.");
  const { error } = await supabase.rpc("remove_friend", { friend_user_id: friendId });
  if (error) throw error;
}

export async function touchFriendPresence(status: Exclude<FriendStatus, "offline">, detail?: string) {
  const supabase = getSupabase();
  const userId = await signedInUserId();
  if (!supabase || !userId) return;
  const { error } = await supabase.from("friend_presence").upsert(
    {
      user_id: userId,
      status,
      detail: detail?.trim().slice(0, 60) || null,
      last_seen: new Date().toISOString(),
    },
    { onConflict: "user_id" },
  );
  if (error) throw error;
}
