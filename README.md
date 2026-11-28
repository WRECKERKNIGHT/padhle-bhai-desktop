# PADHLE MITTAR

An independent exam-prep desk for Indian students. Three small missions a day, a mistake bank that remembers every wrong answer, and a pet coach that reacts to your consistency.

> Exam to tujhe hi dene h bhai.

## Status

This repo is a working V2 product slice:

- Production-style marketing site with custom dual-tone design system.
- Stream-aware onboarding (name/class, exam, CBSE 12 PCM/PCB/PCMB, target percentile, attempt year/level, pet).
- The Desk dashboard with Today's 3, streak, countdown, weak spots and stats.
- Adaptive practice: 6-question adaptive set, 5-question quick drill, mistake vault and weak-spot review.
- Mistake Bank, syllabus tracker, planner, notes, lectures, focus timer, decision simulator, test centre,
  ADDA rooms, 1v1 battle rooms and analytics.
- Timed mocks and full papers with exam-specific sizes/timers, difficulty filters, PYQ-pattern filters,
  countdown, palette, mark-for-review, subject breakdown, full review and saved history.
- 11,698 original in-house questions (11,693 published) across 12 exams, difficulty levels and PYQ patterns,
  plus a licensed-bank importer (`npm run import:questions`).
- YouTube lecture search with embedded player, watched progress and a 45/15 lecture lock with 3-strike violation gate, cooldown and in-lock doubt help.
- Prose word-problem question bank, IMU-CET exam mode, verified chapter resource hub, and merchant-navy sponsorship desk.
- Sticker pack and meme drops: original SVG art + Hinglish lines, unlocked by studying.
- AI pet chat through OpenRouter, with deterministic Hinglish fallbacks when no key is set.
- Personal progress only. No rank tiers, leaderboards or public comparison.
- Exam library with 12 exam pages.
- SEO: metadata, sitemap, robots, manifest, `llms.txt`, JSON-LD.
- Privacy, terms and disclaimer pages.

Progress is stored **locally in the browser** (Zustand + `localStorage`). Email sign-in and cloud sync are
optional and behind `NEXT_PUBLIC_ENABLE_CLOUD_SYNC`; the Supabase schema and RLS are included. 1v1 rooms
and ADDA chat use Supabase Realtime and need cloud sync configured. Apply
`supabase/migrations/001_squad_realtime.sql` for the ADDA membership/message tables and RLS. When cloud
login or Supabase env vars are missing, ADDA chat stays local and the UI says `Local only`.

## Run

```bash
npm install
npm run dev
```

Open http://localhost:3000.

```bash
npm run build
npm run start
npm run lint
```

The scripts build with Webpack (`--webpack`) and Tailwind v4 compiles through PostCSS (`postcss.config.mjs`). Node 20+ is recommended (this build was created with Node 24).

## Routes

| Route | Purpose |
| --- | --- |
| `/` | Landing page, pet adoption demo, FAQ |
| `/onboarding` | Stream-aware setup: exam, CBSE combo, target percentile, time, pet |
| `/app` | The Desk (dashboard) |
| `/app/practice` | Adaptive drill, quick drill, mistake vault, weak spots |
| `/app/mistakes` | Mistake Bank |
| `/app/pet` | Pet species, moods, accessories, sticker shelf and local data reset |
| `/app/planner` | Seven-day planner with dependent blocks and daily progress |
| `/app/planner/setup` | Planner setup and live preview |
| `/app/syllabus` | Chapter tracker and progress |
| `/app/notes` | Main + short notes, quick capture, pinning, templates, flashcards and AI revision cards |
| `/app/lectures` | YouTube lecture search, embeds, watched progress and 45/15 lecture lock |
| `/app/resources` | Verified lecture, notes, textbook and PYQ links by exam/subject/chapter |
| `/app/sponsors` | Merchant Navy sponsorship exams and official sponsor pages |
| `/app/focus` | Focus timer with fullscreen mode and saved sessions |
| `/app/decide` | “What should I do now?” decision simulator |
| `/app/battle` | 1v1 lobby with mixed or topic-specific duels |
| `/app/battle/[code]` | Realtime 1v1 room with rematch and mistake review |
| `/app/boss` | Chapter Boss Fights with HP, lives and timer |
| `/app/test` | Test centre and recent mocks |
| `/app/test/mock` | Timed mock |
| `/app/test/paper` | Paper Mode with section tabs, palette and full review |
| `/app/pyqs/archive` | Official PYQ archive desks and verified direct papers |
| `/app/analytics` | Accuracy, consistency, mistake distribution, mock history, data export |
| `/app/adda` | ADDA overview and local-first room links |
| `/app/squads` | ADDA (max 4, invite code, check-ins, group goal, Jitsi room, optional Supabase realtime chat) |
| `/app/account` | Email sign-in and optional cloud sync |
| `/app/doubt` | Academic-only Hinglish doubt solver |
| `/app/lens` | Photo/camera question solver |
| `/intro` | Animated student-focused intro |
| `/login` | Email magic-link / OTP sign-in |
| `/api/questions` | Question bank summary and validation issues |
| `/api/health` | Public service and integration health |
| `/api/keepalive` | Daily Supabase keepalive ping used by the Vercel cron |
| `/api/battle/questions` | Sanitized question set for battle rooms |
| `/api/battle/answer` | Authenticated answer check for room participants |
| `/api/youtube` | YouTube lecture search proxy |
| `/api/ai/chat`, `/api/ai/plan` | OpenRouter pet chat and planner rewrite |
| `/api/ai/doubt` | Concept-first academic doubt solver (text or image) |
| `/exams` | Exam library |
| `/exams/[slug]` | Exam detail and first-week plan |
| `/privacy`, `/terms`, `/disclaimer` | Policies |

`/app/**` is intentionally `noindex`.

## Stack

- Next.js 16 (App Router) + React 19 + TypeScript
- Tailwind CSS v4 (tokens in `src/app/globals.css`)
- Framer Motion for the pet, hero parallax and micro-interactions
- Zustand with `persist` for local progress
- Lucide icons
- Google Fonts: Bricolage Grotesque (display), Instrument Serif (accent), Geist and Geist Mono (UI)

## Design system

- Ink `#0B0B0C`, paper `#F2EDE4`, acid lime `#D7FF3E`.
- One accent. No gradients-as-personality, no generic purple SaaS look.
- Custom logo: a student face-down on a book.
- Pet: an original SVG blob with six moods, three colours, name customization, idle float and blink.
- All decorative art is hand-authored SVG/CSS.

## Project structure

```text
src/
  app/                 routes, metadata, sitemap, robots, manifest, icon
  components/
    app/               shell, sidebar, topbar, desk widgets, meme drop
    brand/             logo, stickers, meme stickers, sticker shelf
    landing/           hero, marquee, desk scene, meme wall, FAQ
    legal/             policy shell
    pet/               pet SVG and adoption picker
    practice/          adaptive practice engine
    test/              timed mock runner and mock history
    ui/                button
  lib/
    content.ts         exams, features, FAQ
    seed.ts            merged original question bank
    questions-extra.ts additional original questions
    question-bank.ts   validation, provenance, bank stats
    question-forge.ts  deterministic prose word-problem generator
    practice-engine.ts adaptive sessions and mock builders
    resources.ts       verified chapter resource catalog
    sponsors.ts        merchant-navy sponsorship catalog
    pyq-archive.ts     official PYQ desks and direct papers
    squad-chat.ts      optional Supabase realtime ADDA chat
    syllabus.ts        exam syllabus/chapter map
    stickers.ts        sticker definitions and unlock rules
    memes.ts           Hinglish meme lines
    store.ts           local-first state
    sync.ts            optional cloud push/pull
    supabase.ts        lazy browser client
    types.ts
supabase/schema.sql                production data model + RLS
supabase/migrations/001_squad_realtime.sql  ADDA membership/messages + RLS + realtime
docs/                  audit, engagement playbook, blueprint, question pipeline
```

## Environment

Copy `.env.example` to `.env.local`. `NEXT_PUBLIC_SITE_URL` is needed for the public build.

Optional integrations:

- **AI**: `OPENROUTER_API_KEY` (required for AI replies and doubt solving), `OPENROUTER_MODEL`,
  `OPENROUTER_BASE_URL`, `OPENROUTER_MAX_TOKENS`. Without a key the chat uses deterministic Hinglish
  fallbacks; the doubt solver returns a clear "not configured" error.
- **Doubt images**: Lens and the chat camera use the browser camera (enabled in `Permissions-Policy`).
  Photos are compressed client-side and sent only to the configured AI provider.
- **Lectures**: `YOUTUBE_API_KEY`. Restrict the key to YouTube Data API v3. Without a key the lectures page
  shows curated search links.
- **Rate limiting**: `UPSTASH_REDIS_REST_URL` + `UPSTASH_REDIS_REST_TOKEN` are strongly recommended in
  production. Without them, limits are per-process and reset on redeploy.
- **Cloud sync + 1v1**: create a Supabase project, run `supabase/schema.sql`, enable email auth under
  Authentication → Providers, then set `NEXT_PUBLIC_SUPABASE_URL`,
  `NEXT_PUBLIC_SUPABASE_ANON_KEY` and `NEXT_PUBLIC_ENABLE_CLOUD_SYNC=1`. Never expose
  `SUPABASE_SERVICE_ROLE_KEY` to the client.
- **Search Console**: `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` adds the Google verification meta tag.

Sign-in uses email magic links or a 6-digit code. Push overwrites the cloud save; pull overwrites this
device. Local storage remains the default.

Security headers include CSP, HSTS in production, `nosniff`, frame protection, strict referrer policy and a
camera-only permissions policy. Battle answers are checked server-side against room membership; clients never
receive answer keys with the questions.

## Questions

The core bank lives in `src/lib/seed.ts` and `src/lib/questions-extra.ts`. To import a licensed bank:

```bash
npm run import:questions -- data/imports/sample.json --source "Bank name" --license "Licence ref" --dry-run
npm run import:questions -- data/imports/sample.json --source "Bank name" --license "Licence ref"
```

`--dry-run` validates without writing. See `docs/question-pipeline.md` for the JSON/CSV format.

Need more original drafts while a licensed bank is being sourced?

```bash
npm run generate:questions -- --subject Physics --topic "Rotational Motion" --count 20
npm run import:questions -- data/drafts/physics-<timestamp>.json --status in_review
```

AI-assisted drafts from `generate:questions` stay `in_review` and are not served until a subject reviewer
publishes them. The deterministic `src/lib/question-forge.ts` bank is published original template content.

## Deployment

See `docs/deployment.md` for Supabase, Upstash, Vercel, domain and Android release steps. Start with
`docs/cloud-setup.md` for the exact Supabase SQL and env sequence.

## Android APK

Capacitor 8 is configured in `capacitor.config.ts`; the debug APK is built with the local toolchain at
`C:\Users\harsh\android-tools` (JDK 21 + Android SDK 36).

```bash
# Terminal 1: serve the built app on your LAN
npm run build
npm run start

# Terminal 2: build the shell against that server
$env:CAPACITOR_SERVER_URL = "http://<your-LAN-IP>:3000"
npx cap sync android
cd android
.\gradlew.bat assembleDebug
```

The APK lands at `android\app\build\outputs\apk\debug\app-debug.apk` (also copied to
`dist\padhle-bhai-debug.apk`). Install with `adb install -r dist\padhle-bhai-debug.apk`.

The APK is a WebView shell, not a bundled offline app: the AI, lecture and battle APIs live in the Next
server, so the phone must reach `CAPACITOR_SERVER_URL`. Use `http://10.0.2.2:3000` for the Android
emulator, your LAN IP for a phone on the same Wi-Fi, or a deployed HTTPS URL for a real release. Rebuild
after changing the URL.

## Legal and content

- This is an independent product. Do not copy another site's brand, question bank, blog text or assets.
- Exam names are used nominatively to describe what students prepare for.
- Questions are original and inspired by public syllabi and past-paper patterns.
- Dates and patterns are indicative. Always link users to the official conducting body.
- Under-18 users need parental consent when accounts and cloud data launch (DPDP Act, 2023).
- Have the privacy policy, terms and disclaimer reviewed by a lawyer before a public launch.

## Next

1. Replace the placeholder review statuses with explicit per-question review records and a CMS import.
2. Sectional timing and per-section cutoffs in the mock engine.
3. Push ADDA check-ins to Supabase (server functions only; never trust the anon client for writes).
4. Content ops: notes, formula cards, PYQ tagging.
5. Expand the sticker pack further.
6. Playwright smoke tests for onboarding, practice, mocks and persistence.
