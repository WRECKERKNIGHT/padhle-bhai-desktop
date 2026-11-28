import { getSupabase } from "./supabase";

export async function signInWithGoogle(redirectPath = "/login") {
  const supabase = getSupabase();
  if (!supabase) throw new Error("Cloud sync is not configured yet.");
  if (typeof window === "undefined") throw new Error("Google sign-in needs a browser.");

  const { error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: `${window.location.origin}${redirectPath}`,
      queryParams: { prompt: "select_account" },
    },
  });
  if (error) throw new Error(error.message);
}
