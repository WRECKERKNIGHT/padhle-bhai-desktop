# PADHLE MITTAR — Engagement & Retention Playbook

Goal: make a 17–18-year-old *want* to open the app, stay for a session, and come back tomorrow — without dark patterns, fake urgency, or gambling mechanics.

> **Scope decision (Nov 2026):** no ranks, leagues or public leaderboards. Mentions below are historical
> ideation and are intentionally **not** implemented. Retention rests on missions, mistakes, mocks,
> private squads and collectible stickers.

---

## 1. The psychology we are allowed to use

| Principle | What it means | Product translation |
|---|---|---|
| Self-Determination Theory | Humans need autonomy, competence, relatedness | Choose your plan, visible skill growth, squads + pet |
| Fogg Behavior Model | Behavior = Motivation x Ability x Prompt | 1-tap entry, 60-second win, well-timed nudge |
| Hooked loop | Trigger -> Action -> Variable reward -> Investment | Pet nudge -> micro-drill -> surprise reward -> streak/room grows |
| Loss aversion | Losses hurt ~2x more than equal gains | Streaks, streak freezes, "your pet misses you" (used gently) |
| Zeigarnik effect | Unfinished tasks stay top-of-mind | "1 question left in today's set", progress rings |
| Endowed progress | Head start increases completion | Start users at 20% on first quest, pre-filled plan |
| Peak-end rule | We remember the peak and the end | Celebrate the last correct answer, warm session outro |
| Flow | Challenge matches skill | Adaptive Elo, comfort questions, difficulty ramp |
| Variable reward | Unpredictable rewards drive dopamine | Random pet reactions, surprise bonus XP, rare stickers |
| Social proof / relatedness | We do what people like us do | Real squads, class leaderboards, friend streaks |
| Implementation intentions | "When X, I will Y" | "After school at 6pm, 10 questions with [pet]" |
| Fresh start effect | Temporal landmarks motivate reset | Monday leagues, exam countdown, comeback quest |

### Evidence worth copying (and its limits)

**Duolingo streak research**
- Learners who reach a 7-day streak are ~2.4x more likely to return the next day than learners without a streak.
- Separating "extend streak" (one lesson) from "daily goal" increased the share of daily learners on a streak by ~19% for new learners.
- A "Streak Wager" A/B test improved Day-7 retention by ~14% (and Day-1/Day-14 too).
- "Streak Freeze" reduces the all-or-nothing failure that makes people quit.
- Leaderboards + smart notifications were the retention team's first big wins.
- Widgets showing streak/status were reported as effective as push notifications.

**Daily quests research (Frommel & Mandryk, 2022)**
- Engagement rewards are dual-edged: motivation for some, FOMO/chore/obligation for others.
- Recommendations: keep rewards optional, avoid punishing missed days, vary tasks, avoid turning play into a second job.

**Gen Z design signals**
- Autonomy and identity matter more than points; customization and avatars drive attachment.
- Humor, authenticity, and Hinglish beat corporate polish.
- Short sessions, instant feedback, and social co-presence beat long lectures.
- They can smell fake social proof and "AI slop" instantly.

---

## 2. Ethical rules (non-negotiable)

1. No loot boxes, paid random rewards, or gambling-adjacent "spin the wheel for money".
2. No fake scarcity, fake users, or fabricated testimonials.
3. Streaks always have freezes; missing a day never deletes weeks of progress in one hit.
4. Notifications are capped, time-windowed, and easy to mute; no guilt-tripping after 9pm.
5. Minors: no behavioral ads, no manipulative upsells, parental consent flow (India DPDP).
6. Screen-time awareness: session summaries, "you studied 42 min today", no infinite scroll traps.
7. Rewards for *learning behavior* (questions, revision, mistakes fixed), not just app opens.
8. Every "engagement" feature must also make the student better. If it only inflates DAU, cut it.

---

## 3. The PADHLE MITTAR engagement stack

### 3.1 The pet coach ("Saathi")
A named, customizable 2D companion that lives on the dashboard and in sessions.

- **Name + look**: user names it, picks 1 of 4 base characters, unlocks stickers/outfits via study currency (earned, never bought with money).
- **States**: idle, sleepy, hyped, proud, worried, dramatic, zen. State driven by streak, accuracy, time of day, and last session.
- **Voice**: short Hinglish lines, text + optional TTS. Tone: funny older-sibling, never preachy.
- **Actions**: nudge ("bhai 10 minute?), celebrate, roast gently after a silly mistake, remind about revision, react to correct answers in real time.
- **Growth**: pet levels with the student; room/desk evolves (posters, plants, trophies) from milestones.
- **Attachment loop**: pet remembers (e.g. "last time you crushed Wave Optics"), asks about exam day, reacts to absence with a *funny* line, not guilt.
- **Guardrail**: pet never begs for money, never fakes emergencies.

### 3.2 "The Desk" (home base)
A 2D illustrated study room that is the dashboard background. Elements unlock with progress:
- Desk lamp = first session.
- Plant = 3-day streak.
- Poster = first mock passed.
- Trophy shelf = rank milestones.
- Window weather = real time of day.
- Pet sits on the desk, reacts to hover/tap.

This turns abstract XP into a visible, ownable world. It is cheap to render (SVG/CSS), fast, and highly shareable.

### 3.3 Core loop (session design)
**0–60 seconds (entry)**
- One tap opens "Today's 3": 1 mistake fix, 1 micro-drill, 1 revision card.
- Pet greets with context, not a generic "welcome back".
- Instant win available: a 60-second drill with 3 questions.

**2–10 minutes (flow)**
- "One more question" loop: after each correct answer, show next + a progress ring; never a dead end.
- Difficulty adapts (Elo), comfort questions keep confidence up.
- Micro-rewards: combo meter, pet reaction, rare sticker drop, XP burst.

**25 minutes (deep work)**
- Focus Room: timer, lo-fi, pet studying alongside, phone-shake detection (optional).
- Auto-generated break with a meme/revision card.

**Session end (peak-end)**
- "Bhai Brief": what you did, 1 thing you got better at, 1 thing to fix tomorrow.
- Shareable card (Instagram story size) with real stats + pet.
- Pet says one line, closes the loop.

### 3.4 Streaks that don't punish
- Streak = any real learning action (1 drill or 10 questions), not app open.
- **Freezes**: earn 2 per week; auto-used.
- **Sick day**: 1 per month, no questions asked.
- **Repair window**: 24 hours to do a 5-question "comeback quest" to restore a broken streak (once per month).
- Visual streak calendar with "best streak" and "this week" view.
- Never show "you lost everything" screens; show "your pet saved your streak".

### 3.5 Variable rewards (ethical)
- Random *cosmetic* drops after sessions (sticker, desk item, pet reaction).
- Surprise bonus XP for fixing a mistake you got wrong before.
- Rare "perfect set" celebration.
- No paid randomness; no value loss.

### 3.6 Social loops
- **Squad (5 friends)**: shared weekly goal, group streak, squad chat, squad leaderboard.
- **Ghost Race**: race your own past self or a percentile ghost (not a stranger) — removes the "I'm behind" anxiety.
- **Class/Exam leagues**: weekly promotion/demotion (Bronze -> Legend), opt-in.
- **Study rooms**: 25-min co-study with camera-off presence, pet reactions.
- **Doubt Drop**: post a doubt, get AI + peer answers, earn helper XP.
- **Brag cards**: auto-generated exam/streak/rank cards for stories.

### 3.7 Challenge & competence
- **Boss Exam**: weekly 10-question boss battle on the week's weak topics; beat it to unlock a cosmetic.
- **Panic Mode**: last 7 days before exam -> high-yield only, 20-min sprints, "save my marks" plan.
- **Exam Day Simulator**: full NTA-style UI, timer, pressure cues, post-exam debrief.
- **Mistake Vault**: every wrong answer becomes a card; fixing it pays double XP.
- **Concept Map**: prerequisite graph, "root cause" diagnosis, unlock nodes.
- **60-second drills**: perfect for bus rides, queues, before sleep.
- **Daily 3**: mistake fix + drill + revision card.

### 3.8 Comeback & recovery
- After 2+ days away: "Comeback Quest" — 3 easy wins, no guilt, pet is dramatic but happy.
- Re-onboarding: "want to change your plan?" not "you failed".
- Rebuild confidence with easier questions first (flow re-entry).

### 3.9 Notifications (the channel is sacred)
- Max 2/day, 1 by default.
- Windows: 7–9am, 4–7pm, 9–10pm (user-set).
- Content: pet voice, streak status, squad activity, exam countdown — never generic.
- Smart suppression: if ignored 3 days, pause automatically and say so.
- In-app inbox for everything; push is opt-in.

### 3.10 Personalization
- First session ends with a custom home: weak topics, exam countdown, pet name, plan.
- "Why this?" on every recommendation (transparency builds trust).
- Adaptive difficulty + adaptive content mix (video vs drill vs notes) based on behavior.

---

## 4. Metrics to instrument from day one

**Activation**
- Onboarding completion %, time to first correct answer, first-session questions answered.
- D1 return rate, "first win" completion.

**Retention**
- D1 / D7 / D30, streak adoption (>=3 days), streak survival after a miss.
- Comeback rate after 7+ days away.

**Engagement**
- Sessions/user/week, minutes/session, questions/session, drills completed.
- Pet interaction rate, desk item unlocks, squad join rate.
- Notification opt-in, CTR, mute rate.

**Learning (the real KPI)**
- Accuracy delta per topic, mistake-vault fix rate, syllabus coverage.
- Mock score improvement, predicted rank movement.

**Guardrails**
- Late-night usage share, notification fatigue, churn after a broken streak.
- Reports/complaints per 1k users.

---

## 5. Anti-patterns to avoid (learned from the audit)

- Feature sprawl with no hierarchy -> one primary action per screen.
- Jargon ("neural", "stochastic") -> plain Hinglish + English.
- Fake leaderboard users -> real or clearly labeled bots.
- AI content without review -> human-reviewed, cited, dated.
- Ads interrupting practice -> no ads mid-session; contextual only.
- Guilt notifications -> humor + opt-out.
- Pay-to-win -> cosmetics only, everything earnable.

---

## 6. Sources
- Duolingo: "How Streaks keep Duolingo learners committed" (2017); "Improving the Streak" (2020); "The Duolingo Streak Uses Habit Research" (2022); Lenny's Newsletter, "How Duolingo reignited user growth" (2023).
- Frommel & Mandryk, "Daily Quests or Daily Pests?" (ACM CHI PLAY, 2022).
- Research on loss aversion in games (Tomé et al., 2020); SDT (Deci & Ryan); Fogg Behavior Model; Eyal, *Hooked*.
- Gen Z gamification literature (2025–2026 reviews).
