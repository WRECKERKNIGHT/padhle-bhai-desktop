# PADHLE MITTAR — Product & Brand Blueprint

Working name: **PADHLE MITTAR**
Slogan: **EXAM TO TUJHE HI DENE H BHAI!!!**
Vibe: premium but unserious — a study app a 17–18-year-old would actually keep on their home screen.
Rule: dual-tone UI, 3 colors max, 2D sticker/doodle art, no AI-slop, no copyright cloning.

> **Scope decision (Nov 2026):** ranks, leagues, leaderboards and promotion/demotion are **out of scope**.
> Later sections that mention them are historical ideation; the shipped product uses personal progress,
> private squads and stickers only.

---

## 1. Positioning

> "The exam prep app that feels like a game, a friend, and a coach — not a syllabus PDF."

- Audience: Class 8–12 + droppers, JEE / NEET / CUET / boards / state CETs / Olympiads.
- Wedge: emotional attachment (pet + desk + squads) on top of a serious adaptive practice engine.
- Promise: "Open it for 60 seconds. Leave better than you came."
- Anti-positioning: not a video-course marketplace; not a "neural AI" buzzword machine.

---

## 2. Brand

### 2.1 Name & voice
- **PADHLE MITTAR** — Hinglish, affectionate, slightly self-roasting.
- Voice: older sibling who topped the exam but still memes. Short lines. No corporate speak.
- Microcopy examples:
  - Empty state: "Kuch nahi padha aaj? Chalo 3 sawaal. Bas."
  - Streak save: "Bach gaya bhai. Pet ne bacha liya."
  - Wrong answer: "Galat. Par achha attempt. Mistake Vault mein daal diya."
  - Comeback: "2 din gaye. Koi baat nahi. Aaj easy se shuru."
  - Exam countdown: "42 din. Panic nahi, plan."

### 2.2 Logo
Concept: a kid's head face-down on an open book, overwhelmed, but cute.
- Mark: rounded-square sticker, heavy 2-tone line art. Head resting on book, small "zzz"/"..." or a tiny flame. 3 strokes max, readable at 16px.
- Wordmark: heavy condensed, slight -2deg tilt.
- Lockups: horizontal, stacked, mark-only, favicon.
- Art: hand-authored SVG (original), not an AI image. Duotone only (ink + accent, or ink + paper).

### 2.3 Color (pick one, then never add hues)
| Token | Option A "Ink & Lime" | Option B "Ink & Tangerine" | Option C "Midnight & Butter" |
|---|---|---|---|
| Ink (bg) | `#0B0B0C` | `#0C0C0D` | `#0A0F14` |
| Paper (surface) | `#F2EDE4` | `#F6F1E8` | `#F4EFE6` |
| Accent | `#D7FF3E` | `#FF5C35` | `#FFD84D` |
| Muted ink | `#1A1A1C` | `#1B1B1D` | `#131A21` |
| Muted paper | `#DCD5C8` | `#E2DBCE` | `#E4DCCD` |

Rules:
- Exactly one accent. No red/green success states; use accent + ink/paper contrast and iconography.
- Semantic states use symbols, weight, and motion, not new colors.
- Gradients banned except a single subtle paper grain texture.
- Default mode: dark ink canvas + paper cards + accent highlights. Light mode = paper canvas + ink cards.

### 2.4 Typography (all open-license)
- Display: **Bricolage Grotesque** — quirky, premium, great for big Hinglish headlines.
- Editorial accent: **Instrument Serif** italic — for one-word emphasis ("bhai", "phod").
- UI/body: **Geist Sans** or **Inter**.
- Labels/numbers: **Geist Mono** / **JetBrains Mono**.
- Display scale: clamp(3rem, 9vw, 9rem), tight leading, -2% tracking.
- No more than 3 weights per screen.

### 2.5 2D art system
Original SVG sticker pack, duotone:
- Doodles: stars, lightning, arrows, "argh", "phod denge", "ek aur", sparkles, clouds, squiggles.
- Stationery: tape strips, paper clips, sticky notes, torn paper, grid/notebook lines, highlighter swipes.
- Comic: burst shapes, speed lines, thought bubbles, "ping" marks.
- Pet: 4 base characters, expression sheets, outfit stickers.
- Usage: decoration only, never over text; 1–3 stickers per section max; subtle idle motion (2–4px float, 2–6s loops).
- No AI-generated raster art. If a hero illustration is needed, it is hand-authored vector.

### 2.6 Motion
- Easing: `cubic-bezier(.16,1,.3,1)` for entrances; `spring` for playful elements.
- Durations: 180–280ms UI, 400–700ms scene.
- Principles: one hero motion per view, respect `prefers-reduced-motion`, no layout shift.
- Micro-interactions: magnetic CTA, sticker peel on hover, progress-ring fill, pet blink, card tilt (max 4deg), confetti only on milestones.

---

## 3. Landing page (the "superb hero")

Sections:
1. **Hero** — paper canvas, grain, giant kinetic headline `EXAM TO TUJHE HI DENE H BHAI!!!`, subline, CTA "Start 60-second drill" + "Dekh le" (demo). Right: 2D desk scene (kid head on book, pet, floating flashcards, sticky notes) with parallax. Sticker marquee below: `JEE • NEET • CUET • BOARDS • NDA • OLYMPIAD`.
2. **Pain -> promise** — 3 cards: "Syllabus ka pahaad", "Mocks ka darr", "Focus kaise?". Each with a doodle and one-line answer.
3. **Meet your pet** — interactive pet picker, name input, 3 reactions. This is the emotional hook.
4. **The Desk** — scroll-driven reveal of the study room unlocking.
5. **How it works** — 3 steps: diagnose -> daily 3 -> mock + fix.
6. **Proof** — real stats only; if none yet, show product demo instead of fake users.
7. **Exams** — grid of supported exams.
8. **Free/paid** — clear, no dark patterns.
9. **FAQ** — AEO-optimized.
10. **Footer** — sitemap, legal, social.

Performance budget: LCP < 2.0s on mid-range Android, JS < 180KB on landing, no WebGL on first load.

---

## 4. App information architecture

### 4.1 First session
1. Sign up (Google / email / guest).
2. 4-step onboarding (class, target exam, attempt year, prep level) — same questions as the audit, but better UX.
3. Pick + name your pet.
4. **60-second diagnostic drill** (3 questions) -> instant "here's your starting point".
5. Custom home ("The Desk") with today's 3 and exam countdown.

### 4.2 Navigation (5 tabs max)
`Home (Desk)` · `Practice` · `Test` · `Squad` · `You`
Everything else lives inside these:
- Home: today's 3, streak, pet, desk, exam countdown, weak topic, quick actions.
- Practice: drill, topic practice, mistake vault, revision cards, notes, videos, concept map, syllabus.
- Test: diagnostic, quick test, topic test, full mock, boss exam, panic mode, exam-day sim.
- Squad: friends, group streak, study rooms, leaderboard, doubt drop.
- You: stats, ranks, plan, timeline, parent report, referral, settings, pet customization.

### 4.3 Route map
```
/                         landing
/exams                    exam index
/exams/[exam]             exam hub
/exams/[exam]/[subject]   subject hub
/exams/[exam]/[subject]/[topic]
/exams/[exam]/[subject]/[topic]/pyqs
/questions/[id]
/notes, /notes/[slug]
/simulations, /simulations/[slug]
/pricing, /about, /contact, /privacy, /terms, /download, /changelog
/onboarding
/app                      The Desk
/app/practice
/app/practice/[topic]
/app/mistakes
/app/revision
/app/notes
/app/videos
/app/syllabus
/app/concept-map
/app/test                 test center
/app/test/[session]
/app/test/[session]/review
/app/plan
/app/timeline
/app/analytics
/app/arena
/app/squads
/app/room/[id]
/app/ranks
/app/pet
/app/profile
/app/parent
/report/[token]           parent report (public token)
/admin/*                  admin
```

---

## 5. Feature scope (v1)

### Must ship (v1)
- Auth + onboarding + pet picker.
- The Desk home with today's 3, streak, exam countdown, pet.
- Practice engine: adaptive drills, topic practice, mistake vault, revision cards.
- Test center: quick test, topic test, diagnostic, full mock (v1 can be quick+full only).
- Analytics: accuracy by topic, weak areas, progress, predicted rank band.
- Study plan + syllabus tracker.
- Notes + videos (curated links + progress).
- Concept map (prerequisite graph).
- Ranks/XP/points/streak/missions.
- Squads + leaderboard (v1: squad + weekly league).
- Parent report + referral.
- PWA/offline for practice.
- SEO public pages for exams/subjects/topics/notes.
- Admin: questions, syllabus, users, reports.

### v1 additions that make us different
- Pet with states + voice lines.
- The Desk room progression.
- 60-second drills + "one more question" loop.
- Ghost Race.
- Boss Exam weekly.
- Panic Mode.
- Comeback quest.
- Study rooms (co-presence).
- Brag cards.
- Mistake Vault double XP.

### Phase 2
- Arena 1v1 + group battles.
- CUET, BITSAT, NDA, state CETs, Olympiads.
- 3D simulations (own, not copied).
- AI doubt chat with vision/voice.
- Exam-day simulator full.
- More languages (Hindi UI).

---

## 6. Pet coach spec ("Saathi")

### States
`idle`, `blink`, `happy`, `proud`, `hyped`, `sleepy`, `worried`, `shocked`, `zen`, `celebrate`, `sad-but-cute`.

### Triggers
| Trigger | State | Line (example) |
|---|---|---|
| App open | happy | "Aa gaya tu. Chalo shuru." |
| 3-day streak | proud | "Streak dekhi? Main toh fan ho gaya." |
| Wrong answer | supportive | "Galat, par attempt toh kiya. Vault mein daal." |
| 5 correct in a row | hyped | "Phod raha hai bhai!" |
| 10pm, no study | sleepy | "Main so raha hoon... tu bhi so ja." |
| 12am usage | worried | "Bhai, neend bhi syllabus hai." |
| Mock improved | celebrate | "Rank up! Party!" |
| 2 days away | worried | "Kahan tha? Comeback quest ready hai." |
| Exam week | zen | "Bas revision. Naya kuch nahi." |

### Customization
- Name (3–12 chars), base character, outfit/sticker unlocks, room theme.
- All unlocks earned via study; no money.
- Pet level = total questions + streak + mistakes fixed, not time-in-app.

### Implementation
- v1: original SVG rig + CSS/Framer Motion transforms, `<Pet state={...} />`.
- v2: Rive state machine for smooth blending and lip-sync.
- Voice: browser TTS, optional; Hindi/English presets.

---

## 7. Content & legal strategy (the "no suing" part)

### Content sources
1. Official/public exam papers (NTA, CBSE, state boards) — use as source, write original solutions.
2. Original question bank authored/verified by humans (subject experts), with provenance metadata.
3. Licensed/OER notes and images with attribution.
4. Never copy ExamCompass text, questions, blog, logo, or branding.

### Provenance model
Each question/note carries: source, year, exam, license, author, reviewer, review date, confidence, edit history.

### Legal checklist
- Clear "not affiliated with NTA/CBSE/IIT/NEET" disclaimer.
- Nominative fair use of exam names; no logos of exam bodies.
- DPDP Act 2023: parental consent for under-18, data minimization, deletion, grievance officer.
- No behavioral ads to minors; contextual ads or ad-free paid tier.
- Terms, privacy, refund, community guidelines, DMCA/takedown, moderation.
- Trademark search for "PADHLE MITTAR" before launch.
- Content license audit; attribution page.
- Security: RLS, rate limits, audit logs, secrets in env only.

---

## 8. Architecture

### Recommended stack
- **Frontend**: Next.js 15 (App Router) + TypeScript + Tailwind v4 + Framer Motion + Rive (v2) + lucide-react.
- **Backend**: Supabase (Postgres + Auth + Storage + RLS) with Drizzle ORM + Zod.
- **Realtime/leaderboards**: Upstash Redis (sorted sets) + Supabase realtime.
- **AI**: server-only routes; Gemini/OpenAI with streaming, caching, per-user quotas, prompt versioning.
- **Media**: Cloudflare R2 / Supabase Storage; signed URLs.
- **Analytics**: PostHog (product) + Sentry (errors) + Vercel Analytics (web vitals).
- **Email/push**: Resend (email), OneSignal/Web Push (push).
- **Deploy**: Vercel (or Cloudflare Workers via OpenNext). Preview per PR.
- **Testing**: Vitest + Testing Library, Playwright E2E, Lighthouse CI, axe.
- **CI**: GitHub Actions (lint, typecheck, test, build, preview).

### Why Next.js over a pure SPA
Public content needs SSR/ISR for SEO and Core Web Vitals; the app still behaves like an SPA. One codebase, route groups `(marketing)` and `(app)`.

### Data model (core tables)
`users`, `profiles`, `pets`, `pet_unlocks`, `exams`, `subjects`, `chapters`, `topics`, `prerequisites`, `questions`, `options`, `solutions`, `question_sources`, `attempts`, `sessions`, `session_items`, `sm2_cards`, `mistakes`, `notes`, `note_blocks`, `videos`, `video_progress`, `plans`, `plan_blocks`, `streaks`, `streak_events`, `xp_events`, `point_events`, `seasons`, `ranks`, `missions`, `mission_progress`, `leagues`, `squads`, `squad_members`, `battles`, `battle_items`, `doubts`, `doubt_answers`, `referrals`, `referral_events`, `parent_reports`, `notifications`, `audit_logs`, `feature_flags`.

### Key services
- `practiceService`: adaptive selection (Elo + SM-2 + syllabus weightage).
- `questionService`: generation, verification, dedup, provenance, review queue.
- `xpService`: event-sourced XP/points, season rollover, anti-cheat.
- `petService`: state machine, unlock rules, memory lines.
- `planService`: daily 3, weekly plan, panic mode.
- `analyticsService`: topic mastery, predicted rank band, weak-topic graph.
- `squadService`: group streak, league, study rooms.
- `notificationService`: caps, windows, suppression, pet voice.

### Anti-abuse
- Server-authoritative scoring; never trust client XP.
- Rate limits per user/IP; AI quota; idempotency keys.
- Duplicate attempt detection; time-on-question sanity checks.
- RLS on every table; admin audit log.

---

## 9. SEO / AEO plan

- Next.js Metadata API + JSON-LD: `Organization`, `WebSite`, `Course`, `Quiz`, `FAQPage`, `BreadcrumbList`, `Article`.
- Programmatic pages only where we can add unique value (topic, PYQ collection, question, exam pattern, notes). Quality gate: unique explanation, internal links, no thin pages.
- `sitemap.xml` + `sitemap-news.xml`; `robots.txt`; `llms.txt`; RSS.
- OG image generation per page (ImageResponse).
- Canonicals, hreflang `en-IN`/`en`, pagination rules.
- Internal linking: prerequisite graph, related questions, next topic, notes <-> questions.
- Core Web Vitals budget; image optimization; font subsetting; no layout shift.
- Content freshness: last-reviewed dates, reviewer names, changelog.
- Avoid the audit's mistakes: no off-topic AI spam, no fake stats, no localhost links.

---

## 10. Roadmap

### Phase 0 — Foundation (week 1)
Brand tokens, logo SVG, type system, design system, motion primitives, sticker pack v1, landing page, app shell, CI, deploy preview.

### Phase 1 — First session (week 2)
Auth, onboarding, pet picker, The Desk, local practice engine with seed bank, 60-second drill, streak, today's 3.

### Phase 2 — Core loop (weeks 3–4)
Adaptive practice, mistake vault, revision cards, test center (quick/topic/full), results + review, analytics, study plan, syllabus tracker.

### Phase 3 — Engagement (weeks 5–6)
XP/points/ranks/seasons, missions, boss exam, ghost race, panic mode, squads + leagues, study rooms, brag cards, notifications.

### Phase 4 — Content & SEO (weeks 7–8)
Exam/subject/topic pages, question pages, notes, videos, concept map, sitemap/JSON-LD, admin content tools, more exams.

### Phase 5 — Hardening & launch (weeks 9–10)
Security audit, DPDP flow, load test, accessibility, Playwright E2E, Lighthouse, monitoring, support, legal pages, beta -> launch.

### Acceptance criteria per phase
- 0 TypeScript errors, 0 lint errors, tests green.
- Lighthouse mobile >= 90 performance, >= 95 accessibility on public pages.
- No route with broken links; no fake data in production.
- Every screen has an empty, loading, and error state.
- `prefers-reduced-motion` respected.

---

## 11. Team distribution (workstreams)

| Workstream | Owns | Deliverables |
|---|---|---|
| **A. Brand & Design** | Logo, tokens, type, sticker pack, motion, pet art, landing, design QA | Figma/DS, SVG assets, landing, design system docs |
| **B. Frontend Platform** | Next.js app shell, routing, state, design-system components, PWA | App shell, component library, auth UI, dashboards |
| **C. Learning Engine** | Question bank, adaptive selection, SM-2, scoring, analytics | Practice engine, test engine, analytics service |
| **D. Engagement & Social** | Pet, streak, XP, missions, squads, leagues, notifications | Pet system, gamification, squads, push |
| **E. Content & SEO** | Exam/topic/notes content, provenance, programmatic pages, sitemap | Content DB, pages, JSON-LD, editorial workflow |
| **F. Backend & Infra** | Supabase schema, RLS, APIs, Redis, AI gateway, CI/CD, security | Schema, APIs, deploy, monitoring |
| **G. Growth & Legal** | Onboarding funnel, referrals, parent report, DPDP, terms, support | Funnel, legal docs, consent flow, analytics |

Cadence: weekly milestone demo; each stream ships behind a feature flag; design QA gate before merge.

---

## 12. Open decisions (need your call)

1. Final palette: A (Ink & Lime), B (Ink & Tangerine), or C (Midnight & Butter)?
2. Pet base character: blob, cat, potato, or ghost?
3. Deploy target: Vercel + Supabase (fastest) or Cloudflare + D1 (cheaper at scale)?
4. Content: do you have any licensed question bank/notes, or do we build original + public PYQs?
5. Monetization: fully free with contextual ads, freemium, or free-for-students with donations?
6. Do you own examcompass.pages.dev, or are we building an independent competitor (affects content reuse rules)?

---

## 13. Definition of "done" for v1
A student can land, understand it in 5 seconds, sign up, name a pet, do a 3-question diagnostic, see a personalized desk, complete today's 3, fix a mistake, take a quick test, see analytics, save a streak, invite a friend, and come back tomorrow because the pet and the plan are waiting.
