# ExamCompass — Full Feature Audit & Index

Audit date: 2026-11-01
Target: https://examcompass.pages.dev/
Purpose: reverse-engineer the product surface (not to clone assets) so PADHLE MITTAR can ship a better, more engaging product in the same category.

> Method: crawled public routes + sitemap + llms.txt + robots.txt + manifest + RSS, fetched prerendered HTML, and inspected all 90 lazy-loaded JS chunks for route names, UI copy, data collections and game mechanics. Anything marked "(inferred)" comes from bundle strings, not from a logged-in session.

---

## 1. Snapshot

| Item | Finding |
|---|---|
| Product | Free AI-powered exam prep for Indian students |
| Audience | JEE Main/Advanced, NEET UG, CBSE/ICSE Class 8–12 |
| Positioning | "Neural Performance Engine", gap diagnosis, rank prediction, AI mock tests |
| Stack | React 18 + TypeScript + Vite (SPA), React Router, Firebase Auth/Firestore/Functions/Analytics, Cloudflare Pages (+ Cloudflare D1 in video service), Google Gemini + Groq Llama 3.3 70B |
| UI libs | Tailwind-style utility classes, Framer Motion, lucide icons, react-markdown, KaTeX, Mermaid, Three.js, Zod, jsPDF |
| Auth | Google OAuth, email/password, Guest login |
| Monetization | Google AdSense meta tag, "ad-free" upsell copy, affiliate books, free tier |
| Community | Discord, X, Threads, Instagram |
| App | PWA + `/download` page (APK/iOS claims) |
| Public content | 1,392 sitemap URLs: 594 topic pages, 460 "Top 50 PYQ" pages, 294 blog posts, 3 sample question pages, 3 3D simulations, 14 static pages |
| Domain age signal | 2026 copyright, "Class 12 student" founder page |

### What they do well (worth keeping as a baseline)
- Programmatic SEO at scale: one page per exam/subject/topic + top-50 PYQ + question + blog.
- Complete funnel: public SEO pages -> free login -> onboarding -> dashboard -> test -> analytics -> share.
- Real mechanics, not just landing-page claims: XP, seasons, rank tiers, streaks, missions, battles, referrals, parent reports.
- Broad content graph: syllabus, notes, PYQs, videos, simulations, concept map.
- Offline/PWA support and multi-AI fallback.

### Where they are weak (our openings)
- **Brand/UI**: dark-purple "AI slop" gradients, emoji spam, inconsistent type, generic cards, no ownable identity.
- **Copy**: jargon ("Neural", "Stochastic", "Elo-Rank Calibration") that 17–18 year-olds read as cringe.
- **First session**: 4-step onboarding ends in a feature-dump dashboard; weak "next best action".
- **Feature sprawl**: 12 sidebar items with no hierarchy; several routes are stale/broken (e.g. `/privacy-policy` vs `/privacy`, share URLs pointing at `localhost`, `/simulations/` 404).
- **Content quality**: 294 AI blog posts include off-topic filler (UPSC optional, Theory of Computation) — dilutes trust.
- **Fake social proof**: seeded leaderboard users (Aarav Mehta, Aditi Sharma, etc.) shown as real.
- **No emotional companion**: zero attachment object; retention relies on points/streaks only.
- **No ethical guardrails**: loss-aversion-heavy streaks, notification permission asks, ads shown to minors.

---

## 2. Route & page inventory

### 2.1 Public / SEO routes (prerendered)
| Route | What it does |
|---|---|
| `/` | Landing page: hero, syllabus mastery widget, popular exams, "science" features, 3D sims, FAQ, footer |
| `/:exam` | Exam hub (`/jee-mains`, `/jee-advanced`, `/neet`, `/class-8..12`): stats, features, exam pattern, subject roadmaps, FAQ, CTA |
| `/:exam/:subject` | Subject hub: modules, chapter list, CTA |
| `/:exam/:subject/:topic` | Topic page: key takeaways, concepts, PYQ practice, notes link, FAQs, related chapters |
| `/:exam/:subject/:topic/top-50-pyqs` | Curated 50-question collection |
| `/:exam/q/:slug` | Individual question: options, solution, strategy, notes, next chapters |
| `/blog` | 294 posts, categories "Exam Notes" and "Revision", search/filter |
| `/blog/:slug` | Markdown article, SEO metadata, related posts |
| `/simulations` + `/simulations/ac-generator/`, `/solar-system/`, `/wormhole/` | Three.js interactive physics simulations |
| `/founder` | Founder story, social proof, mission |
| `/about`, `/privacy`, `/terms`, `/contact` | Static trust pages |
| `/download` | App/PWA download page |
| `/login` | Auth (SPA route, not prerendered) |
| `/onboarding` | 4-step profile setup (auth-gated) |

### 2.2 Sitemap/feeds/robots
- `sitemap.xml` (1,392 URLs), `sitemap-blogs.xml`.
- `rss.xml` and `feed.xml` (same 294 posts).
- `llms.txt` describing product, routes, differentiators, FAQs (AEO play).
- `robots.txt` allows public, disallows `/dashboard/`, `/login`, `/admin/`, `/onboarding`, `/practice/`; per-bot rules for GPTBot, ClaudeBot, PerplexityBot, etc.
- `manifest.json` PWA (standalone, portrait, theme `#8b5cf6`).
- Hreflang `en-IN` / `en`, OG + Twitter cards, Google/Bing/Yandex verification, AdSense account meta.

### 2.3 Auth & onboarding
Auth screen (`Welcome Back`, `Enter the portal`):
- Continue with Google
- Email + password (min 6 chars) / Sign Up
- Guest login
- Errors for wrong password, existing account, popup blocked, rate limit, offline.

Onboarding = 4 steps + final submit:
1. **"Which Class are you in?"** -> Class 8th, 9th, 10th, 11th, 12th, Dropper.
2. **"What is your Target Exam?"** -> Class 8/9/10 see `Foundation` (sub: "Olympiads & NTSE"), `JEE`, `NEET`; Class 11/12/Dropper see `JEE`, `NEET` (sub: "National Level Exam").
3. **"When is your Attempt?"** -> current year .. +5, pre-selected from class.
4. **"Current Preparation Level"** -> `Beginner` "Just Starting" / `Intermediate` "In Progress" / `Advanced` "Exam Ready".
5. `Generate My Dashboard` -> saves profile, sets `onboardingCompleted`, `streak: 1`, redirects `/dashboard`.

### 2.4 Dashboard routes (26)
`/dashboard`, `/diagnostic`, `/mock`, `/study-plan`, `/lectures`, `/lectures/:topicId`, `/lectures/chapter/:chapterId`, `/simulations`, `/peer-benchmarking`, `/decision-simulator`, `/syllabus`, `/syllabus/:subject`, `/saved-lectures`, `/timeline`, `/notes`, `/analytics`, `/resources`, `/test-center`, `/profile`, `/ranks`, `/concept-map`, `/arena`, `/arena/group`, `/arena/group/:sessionId`, `/dashboard/revision` (linked), `/dashboard/rank-predictor` (linked from public pages).
Sidebar: Overview, Admin Panel (admin only), The Arena, Test Center, Study Plan, Benchmarking, Decision Simulator, Syllabus, Saved Lectures, Timeline, Notes, Analytics.

### 2.5 Admin routes (9)
`/admin/overview`, `/admin/traffic`, `/admin/search`, `/admin/jules`, `/admin/question-review`, `/admin/upload-syllabus`, `/admin/users`, `/admin/audit-logs`, `/admin/system`.

---

## 3. Feature index (every feature found)

Legend: P = public, A = authenticated, AD = admin.

### 3.1 Onboarding & identity
| ID | Feature | Where | Notes |
|---|---|---|---|
| F-001 | Google sign-in | `/login` | OAuth popup |
| F-002 | Email/password sign-up + sign-in | `/login` | 6-char min, error states |
| F-003 | Guest login | `/login` | `isGuest` flag used across UI |
| F-004 | 4-step onboarding wizard | `/onboarding` | progress bar, back/next, animated |
| F-005 | Class selection (8–12, Dropper) | onboarding | auto-suggests attempt year |
| F-006 | Target exam selection | onboarding | Foundation/JEE/NEET |
| F-007 | Attempt year selection | onboarding | +0..+5 with "Recommended" badge |
| F-008 | Prep level selection | onboarding | Beginner/Intermediate/Advanced |
| F-009 | Profile editing | `/dashboard/profile` | name, class, target exam, exam type |
| F-010 | Referral code generation + sharing | `/dashboard/profile` | unique code, "Get My Referral Code" |
| F-011 | Social sharing | many pages | WhatsApp, Telegram, X, Threads |
| F-012 | Cookie consent banner | global | localStorage `cookie_consent` |

### 3.2 Dashboard shell & overview
| ID | Feature | Notes |
|---|---|---|
| F-020 | Collapsible desktop sidebar + mobile drawer | 12 items, admin item conditional |
| F-021 | Exam countdown card | next exam date |
| F-022 | Preparedness % + progress bar | derived from mocks |
| F-023 | Mastery rate % | topic mastery |
| F-024 | Career XP total | lifetime XP |
| F-025 | Daily streak display | flame + count |
| F-026 | Daily goal / "Daily Goal Cleared" / "Knowledge Locked!" state | 900s target inferred |
| F-027 | Daily Missions panel ("Study OS v2.0") | generate/refresh missions, "Solve Mistake" |
| F-028 | Daily Challenge question | one per day, 3-option answer, claim reward, notification request |
| F-029 | "Focus Areas - Watch These Lectures" recommendations | weak-topic → lecture |
| F-030 | Weak/strong topic recommendations | AI insight |
| F-031 | Parent report share button | copies `/report/:userId` URL |
| F-032 | Elite Learner badge | gamification label |
| F-033 | Sync progress | cloud/local sync |
| F-034 | Guest mode banner / limited features | inferred |
| F-035 | Student tips carousel | 4 seeded tips |
| F-036 | Affiliate book cards | e.g. H.C. Verma Concepts of Physics |
| F-037 | AdSense slots | ad-supported free tier |

### 3.3 Test center & mock engine
| ID | Feature | Notes |
|---|---|---|
| F-040 | Diagnostic test (gate) | "Locked: Complete Diagnostic" until done |
| F-041 | Quick Test | short practice |
| F-042 | Topic Test | chapter/topic scope |
| F-043 | Full Mock | full exam pattern, "temporarily under maintenance" copy exists |
| F-044 | Studied Focus mode | only studied chapters |
| F-045 | Challenge mode (+20%) | harder, bonus points |
| F-046 | School syllabus matching mode | MCQs + fill-in-blanks + true/false |
| F-047 | Strict syllabus matching | only in-syllabus questions |
| F-048 | Subject/topic/difficulty pickers | Physics/Chemistry/Maths/Biology, Medium/Random |
| F-049 | Timer (can be disabled in practice) | countdown |
| F-050 | Pause / resume | confirmation modal |
| F-051 | Negative marking | JEE pattern +4/-1 |
| F-052 | JEE numerical + NEET MCQ-only logic | exam-aware |
| F-053 | Question palette / navigation | inferred |
| F-054 | Mark for review | inferred |
| F-055 | AI Tutor inside test | "Exa is re-solving this problem..." |
| F-056 | Exa verification of answers | second pass |
| F-057 | "Comfort questions" injected mid-test | flow-state mechanic |
| F-058 | Dynamic difficulty adaptation | Elo/blended-Elo |
| F-059 | Hybrid question fetch (AI + DB) | `/api/questions`, `question-db.json` |
| F-060 | Offline/fallback questions | OfflineSync pre-cache |
| F-061 | Test history | `/mock?history=true` |
| F-062 | Result screen + score share ("Can you beat my score?") | clipboard/share |
| F-063 | Question review screen | per-question analysis |
| F-064 | PDF export of results/notes/solutions | jsPDF |
| F-065 | Answer-abandonment detection on tab switch | `[Refocus] Tab visibility changed` |
| F-066 | Exam-day simulation (NTA-style UI) | landing copy |
| F-067 | Fatigue-point detection | landing copy (accuracy drop over 3h) |
| F-068 | Seconds-per-mark tracking | landing copy |

### 3.4 Gamification economy
| ID | Feature | Notes |
|---|---|---|
| F-080 | XP (Seasonal XP) | passive learning; 600 XP per study hour claim in copy |
| F-081 | Points (Monthly Points) | tests/MCQs; every attempt counts |
| F-082 | Dual rank ladders (XP and Points) | independent progression |
| F-083 | 10 rank tiers: Bronze, Silver, Gold, Platinum, Diamond, Heroic, Master, Elite Master, Grandmaster, Legend | each tier 5 divisions (except Grandmaster) |
| F-084 | Season reset (admin) | `YYYY-Sn` |
| F-085 | Monthly point cycle | `Point Cycle n` |
| F-086 | XP/point event rules | correct MCQ 40 pts (60 hard), wrong 10 pts, lecture watch XP = min(duration/6, 500), daily claim XP = min(100 + streak*10, 500) |
| F-087 | Daily streak + streak tokens | +1/day, "Daily goal cleared", "+50 XP & +1 Streak Token" |
| F-088 | Streak-saver copy / notifications | permission prompt on daily claim |
| F-089 | Daily login bonus scaling with streak | RankInfo copy |
| F-090 | Daily missions | generate/refresh, 3 tasks |
| F-091 | Daily challenge | one question/day, reward claim |
| F-092 | Leaderboards | global, seeded demo users, exam filter |
| F-093 | Rank badges with selectable art style | 9+ badge designs, emoji/glyph icons |
| F-094 | "Elite Learner" label | profile/overview |
| F-095 | Referral program | code, logs, stats, anti-self-referral, redemption |
| F-096 | Peer benchmarking | national prediction, percentile, monthly/career tabs |
| F-097 | Rank predictor | percentile/rank estimate |
| F-098 | Parent report | shareable `/report/:userId`, PDF |
| F-099 | Social share cards | test scores, referral links |

### 3.5 Arena
| ID | Feature | Notes |
|---|---|---|
| F-110 | 1v1 random matchmaking | queue, "No opponents found" |
| F-111 | Topic-scoped battles | "Select specific topics to battle on" |
| F-112 | Group battle rooms | create/join by invite code |
| F-113 | Lobby / waiting / searching states | battle_sessions |
| F-114 | Battle scoring | player1/player2 score, completion |
| F-115 | Win/Lose/Draw result | DEFEAT / DRAW |
| F-116 | Battle abandonment state | `abandoned` |
| F-117 | Invite link copy | "Link copied!" |
| F-118 | Room full / not found errors | validation |

### 3.6 Study plan & scheduling
| ID | Feature | Notes |
|---|---|---|
| F-130 | AI adaptive study plan | "Your Personalized AI Study Plan" |
| F-131 | Today's Focus | weakest subject nudge |
| F-132 | Break/Revision blocks | schedule slots |
| F-133 | Regenerate plan + refresh AI insight | LLM prompt "brief academic advisor" |
| F-134 | Execute Plan -> daily missions | CTA |
| F-135 | Exam timeline generator | AI event timeline from target exam, "Regenerate Timeline" |
| F-136 | "Setup Required" fallback | no target exam configured |
| F-137 | Syllabus tracker | chapter-wise completion, weightage |
| F-138 | Built-in syllabus preview | constants + uploaded DB |
| F-139 | Syllabus upload admin | CSV/JSON -> batch write `syllabus_v2` |

### 3.7 Content & learning
| ID | Feature | Notes |
|---|---|---|
| F-150 | 594 topic pages | key concepts, weightage, question type, FAQs |
| F-151 | Top-50 PYQ collections | 460 pages |
| F-152 | Individual question pages | solution + strategy + internal links |
| F-153 | Verified NTA PYQ database claim (9,000+) | mostly AI-curated per disclaimer |
| F-154 | AI question generation | batch, semantic verifier, heuristic quality filter, dedup |
| F-155 | Question fallback chain | edge API -> Firestore -> local JSON -> offline |
| F-156 | Chapter notes / revision notes | 294 blog posts, AI-generated |
| F-157 | Notes editor/generator | `/dashboard/notes`, visibility, exam mode |
| F-158 | PDF notes + revision PDF export | client-side |
| F-159 | Revision cards / adaptive revision | `/dashboard/revision` |
| F-160 | "High-Yield Revision Points" | topic summary |
| F-161 | "Expert Tips & Shortcut Traps" | per topic |
| F-162 | Pitfalls & misconceptions | notes sections |
| F-163 | Curated YouTube video library | discovery API, cache, guided sequence |
| F-164 | Video categories | Full One-Shot, Quick Revision, Detailed, Recommended |
| F-165 | Guided sequence vs full library | tabs |
| F-166 | Saved lectures | bookmark, "No saved lectures yet" |
| F-167 | Mark as watched + progress sync | `lecture_watch`, cloud sync |
| F-168 | Multi-language video matching | Hindi, Bengali, Gujarati, Kannada, Malayalam, Marathi, Punjabi, Tamil, Telugu |
| F-169 | Source matching | PW, Apni Kaksha, JEE Wallah, MathonGo, Unacademy |
| F-170 | Chapter Study Hub | notes + videos + practice in one page |
| F-171 | Concept map (Mermaid) | prerequisite graph, weak/review/mastered colors |
| F-172 | Resources vault | curated external resources per topic |
| F-173 | Contribute PYQ ("The Vault") | submit for initial verification |
| F-174 | 3D AC generator simulation | interactive parameters + graphs |
| F-175 | 3D solar system simulation | Keplerian orbits, free camera |
| F-176 | 3D Kerr black hole / wormhole simulation | raytracing, accretion disk |
| F-177 | Affiliate book recommendations | Amazon-style cards |

### 3.8 Analytics & diagnosis
| ID | Feature | Notes |
|---|---|---|
| F-190 | Performance dashboard | JEE/NEET specific weak-area copy |
| F-191 | Line/bar charts | custom SVG charts |
| F-192 | Topic heatmap | strong/weak |
| F-193 | "Developing / Mastered" zones | challenge/stretch |
| F-194 | Subject breakdown | Physics, Chemistry, Maths, Biology |
| F-195 | Mock counts + preparedness | overview |
| F-196 | Mistake tracking ("Solve Mistake") | from wrong answers |
| F-197 | Weak stats + progress stats | concept map |
| F-198 | Peer benchmarking | national percentile simulation |
| F-199 | Decision simulator (JEE vs NEET) | AI comparison, "Run Simulation" |
| F-200 | Rank prediction | percentile + expected rank |
| F-201 | Parent report | shareable progress summary |
| F-202 | Student profile stats | XP, streak, tests taken |

### 3.9 AI systems
| ID | Feature | Notes |
|---|---|---|
| F-210 | "Exa" AI mentor chatbot | floating assistant |
| F-211 | Gemini + Llama 3.3 routing | daily quotas, model tiers |
| F-212 | Streaming responses | SSE/async iterator |
| F-213 | Chat sessions | create/switch/delete history |
| F-214 | Image + PDF upload | vision/OCR questions |
| F-215 | Voice input / call mode | push-to-talk, mute |
| F-216 | Text-to-speech | neural TTS presets + system fallback, Hindi/English |
| F-217 | 3D avatar (`furina.glb`) | talking head |
| F-218 | Suggested follow-up chips | subject-aware |
| F-219 | Simple-terms explanation | "Explain in simple terms" |
| F-220 | Mermaid diagram rendering in chat | flow/graph answers |
| F-221 | Math rendering | KaTeX |
| F-222 | AI study plan + insight | LLM advisor prompt |
| F-223 | AI timeline | exam schedule |
| F-224 | AI question generation + verification | questionEngine |
| F-225 | AI content ops ("Jules") | admin content generation panel |
| F-226 | Daily quota / rate limit errors | "DAILY_LIMIT_REACHED" |
| F-227 | Repetition-loop detection | hard-break stream |

### 3.10 Admin & ops
| ID | Feature | Notes |
|---|---|---|
| F-240 | Admin overview | KPIs |
| F-241 | Traffic analytics | GA4/behavioral |
| F-242 | Search analytics | query insights |
| F-243 | Jules intelligence | AI content pipeline status |
| F-244 | Question review | Zod schema validation, approve/reject |
| F-245 | Syllabus upload | CSV/JSON import, preview, push to cloud |
| F-246 | User management | roles, "Make Admin" |
| F-247 | Audit logs | admin actions |
| F-248 | System control | season reset, AI keys, maintenance toggles |
| F-249 | AdSense placeholders | monetization slots |

### 3.11 Platform / engineering
| ID | Feature | Notes |
|---|---|---|
| F-260 | PWA install prompt | "Add to Home Screen" |
| F-261 | Offline question cache + sync | service worker, localStorage/IndexedDB |
| F-262 | Cloud/local sync service | AI profile rebuild |
| F-263 | Client-side PDF generation | jsPDF |
| F-264 | SEO component | per-page meta, canonical, JSON-LD |
| F-265 | Prerendered public pages | topic/question pages have unique titles/H1 |
| F-266 | Sitemap + RSS + llms.txt | AEO/GEO |
| F-267 | Multi-bot robots rules | AI crawler allow/deny |
| F-268 | Lazy-loaded route chunks | 90 chunks |
| F-269 | Error/loading skeletons | AdminSkeleton, etc. |
| F-270 | Focus trap / scroll lock utilities | modals |
| F-271 | Search/filter on blog | categories |
| F-272 | Guest -> account upgrade path | inferred |
| F-273 | Cookie consent | global |
| F-274 | Notification permission request | daily claim trigger |
| F-275 | Share-to-social utilities | WhatsApp/Telegram/X/Threads |

---

## 4. Data collections observed (Firestore / storage keys)

`profiles`, `engine_questions`, `battle_sessions`, `group_battles`, `leaderboards`, `referral_codes`, `referral_logs`, `referral_stats`, `daily_claim`, `syllabus_v2`, `parents`, `ec_bookmarks`, `lecture_watch`, `saved`, `exams`, `topics`, `questions`, plus cache keys like `exam_compass_recommended_videos_*`, `ec_discovered_v1/v2_*`, `last-watched-*`.

---

## 5. SEO / AEO implementation

- 1,392-URL sitemap; separate blog sitemap.
- Server/prerendered HTML for exam, subject, topic, top-50, question, blog and static pages (unique `<title>`, meta description, H1, breadcrumbs).
- FAQ blocks on every public page (AEO), "Key Takeaways" summaries written for AI overviews.
- `llms.txt` with product description, routes, differentiators, FAQs.
- `robots.txt` tuned per AI crawler; dashboard/admin blocked.
- RSS + Atom feeds; hreflang; canonical; OG/Twitter images; Google/Bing/Yandex verification.
- Internal linking: related chapters, next/previous chapter, related blogs, subject roadmaps.
- Weakness: some off-topic AI blog posts, stale links, and share URLs hardcoded to `localhost` in prerendered HTML.

---

## 6. UX/UI observations (what to beat)

1. **Visual noise**: many gradients, glow borders, emoji, 4+ accent colors; no single ownable look.
2. **Typography**: system/heading mix, inconsistent scale; not premium.
3. **Hero**: long, jargon-heavy, multiple competing CTAs; no memorable visual object.
4. **Dashboard**: 12 equal-weight nav items; no "do this next" hierarchy.
5. **Onboarding**: collects data but doesn't personalize the first screen or first mission.
6. **Gamification**: numbers without emotional attachment; no companion, no story, no surprise.
7. **Social**: leaderboard uses fake seeded users; battles are transactional; no friends/squads by default.
8. **Content trust**: "AI-verified" claims + AI blog spam reduce credibility.
9. **Accessibility**: low-contrast text on dark gradients, small labels, emoji-as-icons.
10. **Performance**: 86 KB HTML shell, many chunks, heavy fonts/CDNs; LCP risk on mobile.

---

## 7. What PADHLE MITTAR should keep, fix, and add

### Keep (mechanics that work)
- Diagnostic -> adaptive practice -> mock -> analytics loop.
- Streaks, XP/points split, rank ladder, leaderboards, missions.
- Topic/content graph + programmatic SEO.
- Video library, notes, PYQs, PDF export.
- Parent report and referrals (strong growth loops in India).
- Offline/PWA.

### Fix
- One brand, one accent, one type system, one motion language.
- First-session personalization: onboarding -> 60-second win -> custom home.
- Content rights: original explanations, official/public papers, human review, citations.
- Honest social proof: real data or clearly labeled demo.
- Ethical engagement: no fake FOMO, no loot boxes, parental consent for minors.

### Add (the wedge)
- Named, customizable 2D pet coach with emotional states and a voice.
- "The Desk" evolving 2D room + study-with-pet sessions.
- Mistake Vault + spaced repetition as a first-class product.
- 60-second micro-drills and "one more question" loops.
- Squads (5 friends) with shared streak and weekly raid.
- Ghost Race vs your past self / percentile ghost.
- Panic Mode (last 7 days) and Exam Day Simulator.
- "Bhai Brief" daily 3-mission card with Hinglish tone.
- Comeback quest after absence (no guilt).
- Streak freezes and "sick day" tokens.
- Real-time co-study rooms with lo-fi and pet reactions.
- Widget-style shareable cards for Instagram stories.
- More exams: CUET UG, BITSAT, NDA, state CETs, Olympiads/NTSE, ICSE.

---

## 8. Legal / risk notes for the rebuild

- Do **not** copy ExamCompass branding, copy, testimonials, founder identity, question bank, or blog text.
- Use official/public exam papers and write original solutions; keep a content provenance log.
- Exam names (JEE, NEET, CBSE, etc.) are trademarks of their owners: use nominative fair use ("for JEE preparation"), add a clear "not affiliated" disclaimer.
- India DPDP Act 2023: users under 18 need verifiable parental consent; minimize data; no behavioral ads to children; document retention and deletion.
- App stores and AdSense have stricter rules for minors; prefer contextual ads or a paid/ad-free model.
- Publish privacy policy, terms, refund (if paid), grievance officer, and DMCA/takedown contact.
- Keep an audit log and moderation for user-generated content (The Vault, squads, chat).
