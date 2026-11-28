import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
const enabled = import.meta.env.VITE_ENABLE_CLOUD_SYNC === "1";

export const cloudConfigured = Boolean(enabled && url && anonKey);

let client: SupabaseClient | null = null;

export function getSupabase() {
  if (!cloudConfigured || !url || !anonKey) return null;
  if (!client) {
    client = createClient(url, anonKey, {
      auth: {
        storageKey: "padhle-bhai-desktop-auth",
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: false,
        flowType: "pkce",
      },
    });
  }
  return client;
}
