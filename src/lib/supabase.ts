import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const enabled = process.env.NEXT_PUBLIC_ENABLE_CLOUD_SYNC === "1";

export const cloudConfigured = Boolean(enabled && url && anonKey);

let client: SupabaseClient | null = null;

export function getSupabase() {
  if (typeof window === "undefined") return null;
  if (!cloudConfigured || !url || !anonKey) return null;
  if (!client) {
    client = createClient(url, anonKey, {
      auth: {
        storageKey: "padhle-bhai-auth",
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        flowType: "pkce",
      },
    });
  }
  return client;
}
