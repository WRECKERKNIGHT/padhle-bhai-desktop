"use client";

import { ArrowRight, Download, Flame, Gauge, Target, Zap } from "lucide-react";
import { MockHistory } from "@/components/test/mock-history";
import { ButtonLink } from "@/components/ui/button";
import { VividStat, VividStatGrid } from "@/components/ui/vivid";
import { PageLoader } from "@/components/ui/page-loader";
import {
  dailyTrend,
  practiceHref,
  recentAccuracy,
  studyDays,
  subjectAccuracy,
  weakTopics,
} from "@/lib/analytics";
import { exportProgressBackup } from "@/lib/backup";
import { publishedQuestionById as questionById } from "@/lib/question-bank";
import { ratingPerDifficulty, ratingStats } from "@/lib/rating";
import { useStore } from "@/lib/store";
import { useMounted } from "@/lib/use-mounted";
import { formatNumber, percent } from "@/lib/utils";

export default function AnalyticsPage() {
  const mounted = useMounted();
  const xp = useStore((state) => state.xp);
  const rating = useStore((state) => state.rating);
  const bestStreak = useStore((state) => state.bestStreak);
  const answered = useStore((state) => state.answered);
  const correct = useStore((state) => state.correct);
  const mistakes = useStore((state) => state.mistakes);
  const mistakesFixed = useStore((state) => state.mistakesFixed);
  const mockResults = useStore((state) => state.mockResults);
  const answerLog = useStore((state) => state.answerLog ?? []);

  if (!mounted) {
    return <PageLoader label="Progress nikal raha hai" />;
  }


  const accuracy = percent(correct, answered);
  const wrong = answered - correct;
  const recovery = percent(mistakesFixed, mistakesFixed + mistakes.length);
  const counts = mistakes.reduce<Record<string, number>>((acc, id) => {
    const question = questionById.get(id);
    if (question) acc[question.subject] = (acc[question.subject] ?? 0) + 1;
    return acc;
  }, {});
  const mistakeRows = Object.entries(counts).sort((a, b) => b[1] - a[1]);
  const maxSubject = mistakeRows[0]?.[1] ?? 1;
  const maxBar = Math.max(answered, correct, wrong, 1);
  const trend = dailyTrend(answerLog, 14);
  const maxDaily = Math.max(...trend.map((point) => point.answered), 1);
  const subjectRows = subjectAccuracy(answerLog);
  const weak = weakTopics(answerLog);
  const weakest = weak[0];
  const weekAccuracy = recentAccuracy(answerLog, 7);
  const ratingForm = ratingStats(answerLog);
  const ratingByDifficulty = ratingPerDifficulty(answerLog);
  const activeDays = studyDays(answerLog, 14).filter(Boolean).length;
  const nextMove = weakest
    ? {
        title: `Fix ${weakest.topic}`,
        body: `${weakest.accuracy}% accuracy in ${weakest.answered} tries. This is the cheapest score left on the table.`,
        href: practiceHref(weakest.subject, weakest.topic),
        cta: "Drill this topic",
      }
    : mockResults.length === 0
      ? {
          title: "Take one timed mock",
          body: "You have practice data but no exam-condition data. One mock will show the real gap.",
          href: "/app/test/mock",
          cta: "Start a mock",
        }
      : {
          title: "Hold the line",
          body: `${activeDays} of the last 14 days had work. Keep the next session small and boring.`,
          href: "/app/practice",
          cta: "Start a drill",
        };

  return (
    <div className="mx-auto max-w-4xl">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mono-label text-lime">Analytics</p>
          <h1 className="display mt-2 text-4xl sm:text-5xl">Proof, not vibes.</h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-paper/50">
            Accuracy, consistency and recovery. The three numbers that actually move a score.
          </p>
        </div>
        <button
          type="button"
          onClick={exportProgressBackup}
          className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border border-line px-4 text-xs font-medium text-paper/60 transition hover:border-lime hover:text-lime"
        >
          <Download className="h-3.5 w-3.5" />
          Download my data
        </button>
      </div>

      <VividStatGrid className="mt-6">
        <VividStat
          tone="lime"
          icon={Target}
          value={`${accuracy}%`}
          label="Overall accuracy"
          hint={`${answered} tries`}
        />
        <VividStat
          tone="sky"
          icon={Gauge}
          value={formatNumber(rating)}
          label="Practice rating"
          hint={`${ratingForm.form} form`}
        />
        <VividStat
          tone="berry"
          icon={Flame}
          value={bestStreak}
          label="Best streak"
          hint={`${weekAccuracy}% this week`}
        />
      </VividStatGrid>


      {answered === 0 ? (
        <div className="mt-10 ink-card flex flex-col items-center px-6 py-16 text-center">
          <span className="grid h-14 w-14 place-items-center rounded-full bg-lime/10 text-lime">
            <Target className="h-6 w-6" />
          </span>
          <h2 className="display mt-5 text-2xl">Nothing to measure yet.</h2>
          <p className="mt-2 max-w-sm text-sm text-paper/45">
            Answer a few questions and this page fills up. No invented numbers.
          </p>
          <ButtonLink href="/app/practice" size="md" className="mt-6">
            Start a drill <ArrowRight className="h-4 w-4" />
          </ButtonLink>
        </div>
      ) : (
        <div className="mt-8 space-y-5">
          <section className="ink-card flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="mono-label text-lime">Next best move</p>
              <h2 className="mt-1.5 text-lg font-semibold">{nextMove.title}</h2>
              <p className="mt-1 max-w-xl text-xs leading-relaxed text-paper/45">{nextMove.body}</p>
            </div>
            <ButtonLink href={nextMove.href} size="md" className="shrink-0">
              {nextMove.cta} <ArrowRight className="h-4 w-4" />
            </ButtonLink>
          </section>

          <section className="ink-card p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-lime/10 text-lime">
                  <Gauge className="h-5 w-5" />
                </span>
                <div>
                  <p className="mono-label text-paper/35">Practice rating</p>
                  <p className="display mt-1 text-3xl text-lime">{formatNumber(rating)}</p>
                  <p className="mt-1 text-[11px] leading-relaxed text-paper/45">
                    Earned from difficulty, accuracy, pace, streaks and comeback wins. Never bought, never ranked against others.
                  </p>
                </div>
              </div>
              <span className="rounded-full border border-lime/30 bg-lime/10 px-3 py-1 text-[10px] font-semibold text-lime">
                {ratingForm.form} · +{ratingForm.earned} this week
              </span>
            </div>
            <div className="mt-4 grid gap-2 sm:grid-cols-3">
              {(["easy", "medium", "hard"] as const).map((difficulty) => {
                const row = ratingByDifficulty[difficulty];
                return (
                  <div key={difficulty} className="rounded-2xl border border-line bg-ink px-4 py-3">
                    <p className="mono-label text-paper/30">{difficulty}</p>
                    <p className="mt-1 text-lg font-semibold">+{row.earned}</p>
                    <p className="text-[10px] text-paper/30">{row.count} attempts</p>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="ink-card p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="mono-label text-paper/35">Last 14 days</p>
              <span className="text-xs text-paper/40">
                {activeDays}/14 active · {weekAccuracy}% this week
              </span>
            </div>
            <div className="mt-5 flex h-36 items-end gap-1.5">
              {trend.map((point) => (
                <div key={point.date} className="group flex h-full min-w-0 flex-1 flex-col justify-end">
                  <div
                    className="w-full rounded-t-md bg-lime/70 transition group-hover:bg-lime"
                    style={{ height: `${Math.max(3, (point.answered / maxDaily) * 100)}%` }}
                    title={`${point.label}: ${point.answered} answered, ${point.accuracy}% accuracy`}
                  />
                </div>
              ))}
            </div>
            <div className="mt-2 flex justify-between text-[9px] text-paper/25">
              <span>{trend[0]?.label}</span>
              <span>{trend[trend.length - 1]?.label}</span>
            </div>
          </section>

          <div className="grid gap-5 lg:grid-cols-[0.9fr_1.1fr]">
          <section className="ink-card flex flex-col items-center p-6">
            <p className="mono-label self-start text-paper/35">Accuracy</p>
            <div
              className="relative mt-6 grid h-44 w-44 place-items-center rounded-full"
              style={{
                background: `conic-gradient(#D7FF3E ${accuracy * 3.6}deg, rgba(242,237,228,0.09) 0)`,
              }}
            >
              <div className="grid h-36 w-36 place-items-center rounded-full bg-ink-2">
                <div className="text-center">
                  <p className="display text-4xl">{accuracy}%</p>
                  <p className="mt-1 text-[10px] uppercase tracking-widest text-paper/35">
                    {correct} of {answered}
                  </p>
                </div>
              </div>
            </div>
            <p className="mt-6 text-center text-xs leading-relaxed text-paper/40">
              {accuracy >= 75
                ? "Genuinely good. Now do it on a bad day."
                : accuracy >= 50
                  ? "The middle zone. Mistakes, not concepts."
                  : "Low accuracy is data, not a verdict. Fix one topic at a time."}
            </p>
          </section>

          <div className="space-y-5">
            <section className="ink-card p-5">
              <p className="mono-label text-paper/35">Activity</p>
              <ul className="mt-4 space-y-4">
                {[
                  { label: "Answered", value: answered, icon: Zap },
                  { label: "Correct", value: correct, icon: Target },
                  { label: "Wrong", value: wrong, icon: Flame },
                ].map((row) => {
                  const Icon = row.icon;
                  return (
                    <li key={row.label}>
                      <div className="flex items-center justify-between text-xs">
                        <span className="flex items-center gap-1.5 text-paper/60">
                          <Icon className="h-3.5 w-3.5 text-lime/70" />
                          {row.label}
                        </span>
                        <span className="text-paper/40">{row.value}</span>
                      </div>
                      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-paper/10">
                        <div
                          className="h-full rounded-full bg-lime"
                          style={{ width: `${(row.value / maxBar) * 100}%` }}
                        />
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>

            <section className="ink-card p-5">
              <div className="flex items-center justify-between">
                <p className="mono-label text-paper/35">Consistency</p>
                <span className="text-xs text-paper/40">{formatNumber(xp)} XP</span>
              </div>
              <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                <div className="rounded-xl border border-line px-2 py-3">
                  <p className="display text-xl">{bestStreak}</p>
                  <p className="mt-0.5 text-[9px] uppercase tracking-wider text-paper/30">best streak</p>
                </div>
                <div className="rounded-xl border border-line px-2 py-3">
                  <p className="display text-xl">{mistakesFixed}</p>
                  <p className="mt-0.5 text-[9px] uppercase tracking-wider text-paper/30">fixed</p>
                </div>
                <div className="rounded-xl border border-line px-2 py-3">
                  <p className="display text-xl">{mockResults.length}</p>
                  <p className="mt-0.5 text-[9px] uppercase tracking-wider text-paper/30">mocks</p>
                </div>
              </div>
              <div className="mt-4 flex items-center justify-between text-[11px]">
                <span className="text-paper/40">Mistake recovery</span>
                <span className="text-lime">{recovery}%</span>
              </div>
              <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-paper/10">
                <div className="h-full rounded-full bg-lime" style={{ width: `${recovery}%` }} />
              </div>
              <p className="mt-2 text-[11px] text-paper/35">
                Personal progress only. No rank tiers, no comparison board.
              </p>
            </section>
          </div>

          <section className="ink-card p-5">
            <div className="flex items-center justify-between">
              <p className="mono-label text-paper/35">Subject accuracy</p>
              <ButtonLink href="/app/practice" variant="ghost" size="sm">
                Practice <ArrowRight className="h-3.5 w-3.5" />
              </ButtonLink>
            </div>
            {subjectRows.length === 0 ? (
              <p className="mt-4 text-sm text-paper/40">No subject data yet.</p>
            ) : (
              <ul className="mt-4 space-y-3">
                {subjectRows.map((row) => (
                  <li key={row.subject}>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-paper/65">{row.subject}</span>
                      <span className={row.accuracy >= 70 ? "text-lime" : "text-paper/40"}>
                        {row.accuracy}% · {row.answered}Q
                      </span>
                    </div>
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-paper/10">
                      <div className="h-full rounded-full bg-lime" style={{ width: `${row.accuracy}%` }} />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="ink-card p-5">
            <div className="flex items-center justify-between">
              <p className="mono-label text-paper/35">Weak topics</p>
              <span className="text-[10px] text-paper/30">3+ tries, below 80%</span>
            </div>
            {weak.length === 0 ? (
              <p className="mt-4 text-sm text-paper/40">No weak topic with enough attempts. Keep stacking data.</p>
            ) : (
              <ul className="mt-4 space-y-2.5">
                {weak.map((topic) => (
                  <li key={`${topic.subject}-${topic.topic}`}>
                    <ButtonLink href={practiceHref(topic.subject, topic.topic)} variant="ghost" size="sm" className="w-full justify-between">
                      <span className="truncate">{topic.topic}</span>
                      <span className="shrink-0 text-paper/40">{topic.accuracy}%</span>
                    </ButtonLink>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="ink-card p-5 lg:col-span-2">
            <div className="flex items-center justify-between">
              <p className="mono-label text-paper/35">Mistake distribution</p>
              <ButtonLink href="/app/mistakes" variant="ghost" size="sm">
                Open bank <ArrowRight className="h-3.5 w-3.5" />
              </ButtonLink>
            </div>
            {mistakeRows.length === 0 ? (
              <p className="mt-4 text-sm text-paper/40">No active mistakes. Suspicious, but okay.</p>
            ) : (
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {mistakeRows.map(([subject, count]) => (
                  <li key={subject}>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-paper/65">{subject}</span>
                      <span className="text-paper/35">{count}</span>
                    </div>
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-paper/10">
                      <div
                        className="h-full rounded-full bg-lime"
                        style={{ width: `${(count / maxSubject) * 100}%` }}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="ink-card p-5 lg:col-span-2">
            <div className="flex items-center justify-between">
              <p className="mono-label text-paper/35">Timed mocks</p>
              <ButtonLink href="/app/test/mock" variant="ghost" size="sm">
                New mock <ArrowRight className="h-3.5 w-3.5" />
              </ButtonLink>
            </div>
            <div className="mt-4">
              <MockHistory />
            </div>
          </section>
          </div>
        </div>
      )}
    </div>
  );
}

