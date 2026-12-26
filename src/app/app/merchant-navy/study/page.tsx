"use client";

import { useMemo, useState } from "react";
import { ArrowRight, BookOpenCheck, Check, ClipboardList, Lightbulb, Search, Sparkles } from "lucide-react";
import {
  MerchantNavyHeader,
  MerchantNavyPetGuide,
  MerchantNavyTabs,
} from "@/components/merchant-navy/merchant-navy-ui";
import { askPet } from "@/components/practice/ask-pet";
import { Button, ButtonLink } from "@/components/ui/button";
import { PageLoader } from "@/components/ui/page-loader";
import { VividStat, VividStatGrid } from "@/components/ui/vivid";
import {
  merchantNavyDailyRoutine,
  merchantNavyEssayPrompts,
  merchantNavyMaritimeFacts,
  merchantNavyMockReviewSteps,
  merchantNavyStudyPhases,
  merchantNavyStudySubjects,
  merchantNavyStudySyllabus,
} from "@/lib/merchant-navy-study-guide";
import { useMounted } from "@/lib/use-mounted";
import { cn } from "@/lib/utils";

const CHECKLIST_KEY = "padhle:merchant-navy-study-checklist";

function loadDone(): string[] {
  try {
    const raw = window.localStorage.getItem(CHECKLIST_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === "string") : [];
  } catch {
    return [];
  }
}

export default function MerchantNavyStudyGuidePage() {
  const mounted = useMounted();
  const [done, setDone] = useState<string[]>(() => (typeof window === "undefined" ? [] : loadDone()));
  const [subject, setSubject] = useState("All");
  const [query, setQuery] = useState("");

  const subjects = ["All", ...Array.from(new Set(merchantNavyStudySyllabus.map((item) => item.subject)))];
  const syllabus = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return merchantNavyStudySyllabus.filter((item) => {
      if (subject !== "All" && item.subject !== subject) return false;
      if (needle && !`${item.topic} ${item.focus}`.toLowerCase().includes(needle)) return false;
      return true;
    });
  }, [query, subject]);
  const essays = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return merchantNavyEssayPrompts;
    return merchantNavyEssayPrompts.filter((item) => item.toLowerCase().includes(needle));
  }, [query]);
  const doneCount = merchantNavyStudySyllabus.filter((item) => done.includes(`${item.subject}:${item.topic}`)).length;

  if (!mounted) return <PageLoader label="Study guide khul rahi hai" />;

  function toggle(key: string) {
    const next = done.includes(key) ? done.filter((item) => item !== key) : [...done, key];
    setDone(next);
    try {
      window.localStorage.setItem(CHECKLIST_KEY, JSON.stringify(next));
    } catch {
      return;
    }
  }

  return (
    <div className="mx-auto max-w-6xl">
      <MerchantNavyHeader
        kicker="Study guide"
        title={
          <>
            Syllabus first. <span className="serif italic">Noise later.</span>
          </>
        }
        body="A clean prep map from your local practice guides, chapter notes and essay lists. Tick topics as you finish them, then drill them in the written bank."
        actions={
          <>
            <ButtonLink href="/app/merchant-navy/written" variant="outline" size="md">
              Open written bank
            </ButtonLink>
            <ButtonLink href="/app/merchant-navy" size="md">
              Control room
            </ButtonLink>
          </>
        }
      />
      <MerchantNavyTabs active="/app/merchant-navy/study" />

      <div className="ink-card mt-5 flex items-start gap-3 p-4 text-xs leading-relaxed text-paper/60">
        <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-butter" />
        <p>
          These are distilled prep notes from practice material on this device, not an official notification. Always confirm exam pattern, dates, fees and eligibility on the official IMU or sponsor notice.
        </p>
      </div>

      <VividStatGrid className="mt-5">
        <VividStat tone="lime" icon={BookOpenCheck} value={`${merchantNavyStudySubjects.length}`} label="Subjects" hint="Priority map" />
        <VividStat tone="sky" icon={ClipboardList} value={`${doneCount}/${merchantNavyStudySyllabus.length}`} label="Topics ticked" hint="Saved on this device" />
        <VividStat tone="tangerine" icon={Sparkles} value={`${merchantNavyEssayPrompts.length}`} label="Essay prompts" hint="Writing practice" />
        <VividStat tone="mint" icon={Check} value="10 months" label="Roadmap" hint="Three phases" />
      </VividStatGrid>

      <section className="mt-7">
        <p className="mono-label text-lime">Start here</p>
        <h2 className="display mt-1 text-3xl">Pick one move, not the whole ocean</h2>
        <div className="mt-4 grid gap-3 lg:grid-cols-3">
          <article className="ink-card p-4 sm:p-5">
            <p className="mono-label text-sky">Step 1</p>
            <h3 className="display mt-1 text-xl">Take a 20-question baseline</h3>
            <p className="mt-2 text-xs leading-relaxed text-paper/55">No pressure. Just see where you stand before making a timetable.</p>
            <div className="mt-4">
              <ButtonLink href="/app/merchant-navy/written" size="sm">Start quick drill <ArrowRight className="h-3.5 w-3.5" /></ButtonLink>
            </div>
          </article>
          <article className="ink-card p-4 sm:p-5">
            <p className="mono-label text-tangerine">Step 2</p>
            <h3 className="display mt-1 text-xl">Fix one weak subject</h3>
            <p className="mt-2 text-xs leading-relaxed text-paper/55">Use the checklist below, then drill only that topic. Small reps beat random scrolling.</p>
            <div className="mt-4">
              <ButtonLink href="/app/merchant-navy/written?topic=Mathematics" variant="outline" size="sm">Practice a topic</ButtonLink>
            </div>
          </article>
          <article className="ink-card p-4 sm:p-5">
            <p className="mono-label text-mint">Step 3</p>
            <h3 className="display mt-1 text-xl">Say one answer aloud</h3>
            <p className="mt-2 text-xs leading-relaxed text-paper/55">Written prep and interview prep are the same selection. Train both.</p>
            <div className="mt-4">
              <ButtonLink href="/app/merchant-navy/interview-prep" variant="outline" size="sm">Open interview prep</ButtonLink>
            </div>
          </article>
        </div>
      </section>

      <section className="mt-7">
        <p className="mono-label text-lime">Where to spend your hours</p>
        <h2 className="display mt-1 text-3xl">Subject map</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {merchantNavyStudySubjects.map((item) => (
            <article key={item.name} className="ink-card p-4 sm:p-5">
              <div className="flex items-start justify-between gap-3">
                <h3 className="display text-xl">{item.name}</h3>
                <span className="rounded-full border border-lime/40 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-lime">
                  {item.weightHint}
                </span>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-paper/70">{item.approach}</p>
              <p className="mt-2 text-xs leading-relaxed text-paper/45">
                <span className="font-semibold text-paper/70">Drill:</span> {item.practice}
              </p>
            </article>
          ))}
        </div>
      </section>

      <section className="mt-8 grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="ink-card p-4 sm:p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="mono-label text-lime">Topic checklist</p>
              <h2 className="display mt-1 text-2xl">Cover the syllabus, one box at a time</h2>
            </div>
            <label className="relative block w-full sm:w-56">
              <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-paper/30" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value.slice(0, 100))}
                placeholder="Filter topics or essays..."
                aria-label="Filter study topics and essay prompts"
                className="h-10 w-full rounded-full border border-line bg-ink-2 pl-10 pr-4 text-xs text-paper outline-none focus:border-lime"
              />
            </label>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {subjects.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setSubject(item)}
                aria-pressed={subject === item}
                className={cn(
                  "min-h-9 rounded-full border px-3.5 text-xs font-semibold transition",
                  subject === item
                    ? "border-lime bg-lime text-ink"
                    : "border-line text-paper/55 hover:border-lime/60 hover:text-lime",
                )}
              >
                {item}
              </button>
            ))}
          </div>
          <div className="mt-4 space-y-2">
            {syllabus.map((item) => {
              const key = `${item.subject}:${item.topic}`;
              const checked = done.includes(key);
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => toggle(key)}
                  aria-pressed={checked}
                  className={cn(
                    "flex w-full items-start gap-3 rounded-xl border p-3 text-left transition",
                    checked ? "border-mint/50 bg-mint/10" : "border-line hover:border-lime/50",
                  )}
                >
                  <span
                    className={cn(
                      "mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-md border",
                      checked ? "border-mint bg-mint text-ink" : "border-paper/30 text-transparent",
                    )}
                  >
                    <Check className="h-3.5 w-3.5" strokeWidth={3} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-bold text-paper">{item.topic}</span>
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-paper/35">{item.subject}</span>
                    </span>
                    <span className="mt-1 block text-[11px] leading-relaxed text-paper/50">{item.focus}</span>
                  </span>
                </button>
              );
            })}
            {syllabus.length === 0 ? <p className="py-6 text-center text-xs text-paper/45">Koi topic nahi mila. Filter reset karo.</p> : null}
          </div>
        </div>

        <div className="space-y-4">
          <div className="ink-card p-4 sm:p-5">
            <p className="mono-label text-tangerine">10-month roadmap</p>
            <h2 className="display mt-1 text-2xl">Three phases, no drama</h2>
            <div className="mt-4 space-y-3">
              {merchantNavyStudyPhases.map((item) => (
                <div key={item.phase} className="rounded-xl border border-line p-3.5">
                  <p className="mono-label text-paper/40">{item.phase}</p>
                  <p className="mt-1 text-sm font-bold text-paper">{item.title}</p>
                  <p className="mt-1.5 text-xs leading-relaxed text-paper/55">{item.body}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="ink-card p-4 sm:p-5">
            <p className="mono-label text-sky">Daily rhythm</p>
            <h2 className="display mt-1 text-2xl">A timetable you can keep</h2>
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              {merchantNavyDailyRoutine.map((item) => (
                <div key={item.slot} className="rounded-xl border border-line p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-lime">{item.slot}</span>
                    <span className="text-[10px] font-semibold text-paper/40">{item.duration}</span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-paper/65">{item.task}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="ink-card p-4 sm:p-5">
            <p className="mono-label text-mint">After every mock</p>
            <h2 className="display mt-1 text-2xl">Error log beats more mocks</h2>
            <ol className="mt-3 space-y-2 text-xs leading-relaxed text-paper/65">
              {merchantNavyMockReviewSteps.map((step, index) => (
                <li key={step} className="flex gap-3">
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full border border-mint/50 text-[10px] font-bold text-mint">
                    {index + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
            <div className="mt-4">
              <ButtonLink href="/app/merchant-navy/written" size="sm">
                Drill the weak topics <ArrowRight className="h-3.5 w-3.5" />
              </ButtonLink>
            </div>
          </div>
        </div>
      </section>

      <section className="mt-8">
        <p className="mono-label text-butter">Maritime quick facts</p>
        <h2 className="display mt-1 text-3xl">Small facts, strong answers</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {merchantNavyMaritimeFacts.map((item) => (
            <article key={item.label} className="ink-card p-4">
              <p className="mono-label text-lime">{item.label}</p>
              <p className="display mt-1.5 text-lg leading-tight">{item.value}</p>
              <p className="mt-2 text-xs leading-relaxed text-paper/55">{item.note}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="mt-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mono-label text-berry">Essay practice</p>
            <h2 className="display mt-1 text-3xl">Write 250 words, then say it aloud</h2>
          </div>
          <span className="text-xs text-paper/40">{essays.length} prompts</span>
        </div>
        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          {essays.map((item) => (
            <div key={item} className="ink-card flex items-center justify-between gap-3 p-3.5">
              <p className="text-xs leading-relaxed text-paper/75">{item}</p>
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  askPet({
                    prompt: `Help me plan a 250-word essay on "${item}" in simple Hinglish. Give me a clear intro, 3 body points and a closing line.`,
                    topic: "Essay practice",
                  })
                }
              >
                Plan with PET
              </Button>
            </div>
          ))}
          {essays.length === 0 ? <p className="py-6 text-center text-xs text-paper/45">Koi essay prompt nahi mila.</p> : null}
        </div>
      </section>

      <MerchantNavyPetGuide
        title="PET turns notes into marks."
        body="Stuck on a chapter or an essay? Ask PET to quiz you, mark your answer, and tell you the shortest way to fix a weak topic."
        prompt="Quiz me on 5 high-priority IMUCET topics from my study guide in simple Hinglish, one question at a time."
        actions={[
          { label: "Physics drill", prompt: "Give me 5 IMUCET Physics MCQs on work, energy and power with step-by-step solutions." },
          { label: "Essay structure", prompt: "Teach me a simple 250-word essay structure for Merchant Navy interviews in Hinglish." },
          { label: "Mock analysis", prompt: "How should I analyse a wrong IMUCET mock answer so I do not repeat the mistake?" },
        ]}
        tone="lime"
      />
    </div>
  );
}
