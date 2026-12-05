import type { EmailOtpType } from "@supabase/supabase-js";
import { getSupabase } from "./supabase";

export type AuthLinkResult = { ok: true } | { ok: false; error: string };

const emailOtpTypes = new Set<string>([
  "signup",
  "invite",
  "magiclink",
  "recovery",
  "email_change",
  "email",
]);

function bodyParam(url: URL, key: string) {
  const hash = new URLSearchParams(url.hash.replace(/^#/, ""));
  return url.searchParams.get(key) ?? hash.get(key);
}

export function hasAuthLinkParams(raw: string) {
  try {
    const url = new URL(raw);
    return ["code", "token", "token_hash", "access_token", "error", "error_description"].some(
      (key) => Boolean(bodyParam(url, key)),
    );
  } catch {
    return false;
  }
}

export function appAuthLink(raw: string) {
  try {
    const url = new URL(raw);
    if (url.protocol !== "https:" && url.protocol !== "http:") return raw;
    return `app.padhlebhai://auth/callback${url.search}${url.hash}`;
  } catch {
    return raw;
  }
}

export async function completeAuthFromUrl(raw: string): Promise<AuthLinkResult> {
  const supabase = getSupabase();
  if (!supabase) return { ok: false, error: "Cloud sync is not configured." };

  let url: URL;
  try {
    url = new URL(raw.trim());
  } catch {
    return { ok: false, error: "That does not look like a sign-in link." };
  }

  const errorMessage =
    bodyParam(url, "error_description") ?? bodyParam(url, "error") ?? null;
  if (errorMessage) return { ok: false, error: errorMessage };

  const accessToken = bodyParam(url, "access_token");
  const refreshToken = bodyParam(url, "refresh_token");
  if (accessToken && refreshToken) {
    const { error } = await supabase.auth.setSession({
      access_token: accessToken,
      refresh_token: refreshToken,
    });
    return error ? { ok: false, error: error.message } : { ok: true };
  }

  const code = bodyParam(url, "code");
  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return { ok: true };
    const { data } = await supabase.auth.getSession();
    if (data.session) return { ok: true };
    return { ok: false, error: error.message };
  }

  const tokenHash = bodyParam(url, "token_hash") ?? bodyParam(url, "token");
  if (tokenHash) {
    const requestedType = bodyParam(url, "type") ?? "email";
    const type = (emailOtpTypes.has(requestedType) ? requestedType : "email") as EmailOtpType;
    const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type });
    if (!error) return { ok: true };

    const email = bodyParam(url, "email");
    if (email && /^\d{6}$/.test(tokenHash)) {
      const { error: codeError } = await supabase.auth.verifyOtp({
        email,
        token: tokenHash,
        type: "email",
      });
      return codeError ? { ok: false, error: codeError.message } : { ok: true };
    }
    return { ok: false, error: error.message };
  }

  return { ok: false, error: "This link is missing its sign-in token. Copy the full email link." };
}
