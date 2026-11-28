# Production deployment

## 1. Supabase

1. Create a project and copy the project URL, anon key and service-role key.
2. Run `supabase/schema.sql` in the SQL editor.
3. Under Authentication → Providers, enable Email and Google. Keep email confirmations on.
4. Add the production callback URLs (`https://<domain>/login`, `https://<domain>/app/account`) and
   local `http://localhost:3000/login`, `http://localhost:3000/app/account` to the allowed redirect
   URLs.
5. Set `.env.local`:

```bash
NEXT_PUBLIC_ENABLE_CLOUD_SYNC=1
NEXT_PUBLIC_SUPABASE_URL=https://<project>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon-key>
SUPABASE_SERVICE_ROLE_KEY=<server-only-key>
```

Never ship the service-role key to the browser. Cloud login and 1v1 rooms stay disabled while the flag is `0`.

## 2. Upstash

Create a Redis database and set `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` in Vercel.
Without them, rate limits are per-process and reset on redeploy.

## 3. Vercel

1. Authenticate: `vercel login` (repair/remove a corrupt `~\AppData\Roaming\com.vercel.cli\Data\auth.json` first).
2. Link the project: `vercel link`.
3. Add every variable from `.env.example` to Production/Preview, with `NEXT_PUBLIC_SITE_URL` set to the
   real HTTPS origin.
4. Deploy: `vercel --prod`.
5. Point the domain at Vercel and wait for HTTPS.

Windows note: if the CLI stops with `EPERM: operation not permitted, symlink`, deploy from WSL or use
the Vercel Git integration instead of the Windows CLI. Do not disable filesystem protections globally.

## 4. Launch checks

```bash
npx tsc --noEmit
npm run lint
npm run build
```

Then check `/`, `/intro`, `/login`, `/onboarding`, `/app`, `/app/doubt`, `/app/lens`, `/app/battle`,
`/app/adda`, `/app/notes`, `/app/pet`, `/app/planner/setup`, `/api/health`, `/api/questions`,
`/opengraph-image`, `/apple-icon`, `/sitemap.xml` and `/robots.txt` over HTTPS. Confirm:

- `/api/health` reports `ai`, `youtube`, `cloud` and `distributedRateLimit` as expected.
- Login sends a real email and returns to `/login`.
- Two signed-in browsers can create and join a battle room, and answers are checked only server-side.
- Lens/text doubt returns concept → method → hints → answer, and refuses non-academic prompts.
- YouTube keys are restricted to YouTube Data API v3 and all keys are rotated if ever exposed.

## 5. Android

The current debug APK is a server-dependent WebView shell. For release:

- Build with the production HTTPS URL (`CAPACITOR_SERVER_URL`), not a LAN HTTP address.
- Create a release keystore outside the repo:
  `keytool -genkeypair -v -keystore padhle-bhai-release.jks -alias padhle-bhai -keyalg RSA -keysize 2048 -validity 10000`.
- Copy `android/keystore.properties.example` to `android/keystore.properties`, point `storeFile` at the
  keystore, and fill the passwords. Both files are gitignored.
- Bump `versionCode`/`versionName` in `android/app/build.gradle`, then build:
  `cd android; .\gradlew.bat bundleRelease` (AAB at `android/app/build/outputs/bundle/release/`).
- Add the production domain to `android/app/src/main/res/xml/network_security_config.xml` if cleartext is
  ever needed (prefer HTTPS only).
- Test camera/gallery capture and the doubt flow on a real device.
