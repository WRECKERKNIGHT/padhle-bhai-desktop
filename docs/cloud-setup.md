# Cloud setup

The app is local-first until you sign in. Cloud auth, cross-device auto-save and shared ADDA rooms turn
on only when the Supabase and Upstash env vars exist. Once signed in, profile and progress save automatically.

## 1. Supabase

1. Create a project at https://supabase.com and copy the project URL, anon key and service-role key.
2. Open **SQL Editor** and run `supabase/schema.sql` once. It creates profiles, questions, attempts,
   mistakes, missions, squads, squad members and battle rooms, with row-level security.
3. In **Authentication > Providers**, enable Email OTP and Google. Add the production callback
   URLs `https://your-domain/login`, `https://your-domain/start` and `https://your-domain/app/account`
   (plus the local `http://localhost:3000/login`, `/start` and `/app/account`) to the allowed redirect URLs. For Google,
   paste the OAuth client ID/secret from Google Cloud Console.
4. Add the values to `.env.local` and the hosting provider:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
```

The service-role key is server-only. Never prefix it with `NEXT_PUBLIC_`.

5. Restart the app and check `/api/health`. It should report `cloud: true`.

## 2. Distributed rate limit (recommended)

Create an Upstash Redis database and add:

```bash
UPSTASH_REDIS_REST_URL=...
UPSTASH_REDIS_REST_TOKEN=...
```

Without this, rate limits are per-process and reset on deploy.

## 3. What syncs

`src/lib/sync.ts` pushes the local snapshot into `profiles.progress` and mirrors display fields:
name, class, exam, attempt year, target percentile, prep level, pet name, pet colour, pet species and
pet accessory. Notes, planner, mistakes, mock results, lecture progress and the per-answer log
travel inside the same snapshot. The stored value is a `padhle-v2` envelope with separate `web`,
`desktop` and `mobile` keys, so one app cannot overwrite another app's save. On sign-in, the newer of
the device save and the matching cloud key is chosen; after that every change auto-saves to the
signed-in account. Guest mode stays on this device. Account also has a full JSON backup export/restore
that works without Supabase.

ADDA/squads are still local-first. The schema has `squads` and `squad_members`; shared realtime rooms
need server routes plus Realtime enabled on those tables before they can sync across devices.
Video rooms use public Jitsi room names, so they work without a database, but anyone with the room
link can join. Do not put private data in the room name.

## 4. Deploy

Set these on Vercel:

```bash
NEXT_PUBLIC_SITE_URL=https://your-domain
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
UPSTASH_REDIS_REST_URL=...
UPSTASH_REDIS_REST_TOKEN=...
OPENROUTER_API_KEY=...
YOUTUBE_API_KEY=...
NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION=...
```

Then run the SQL file against the production project and verify `/api/health`, login OTP, sync push,
sync pull and an ADDA video room in a private window.

## 5. Native apps

Desktop reads `VITE_ENABLE_CLOUD_SYNC`, `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` from
`apps/desktop/.env.local`. Mobile reads `EXPO_PUBLIC_ENABLE_CLOUD_SYNC`, `EXPO_PUBLIC_SUPABASE_URL`
and `EXPO_PUBLIC_SUPABASE_ANON_KEY` from `apps/mobile/.env.local`. Only the public anon key belongs in
these files; the service-role key must never ship in a native bundle.

Both native apps use email OTP sign-in and auto-save after changes. Mobile stores the auth session in
encrypted `expo-secure-store` chunks, and desktop stores it in the app WebView's local storage. Signing
out or leaving cloud sync disabled keeps the local-first desk intact.
