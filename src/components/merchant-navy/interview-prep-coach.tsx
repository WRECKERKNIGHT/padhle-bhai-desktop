"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  ArrowRight,
  BookOpen,
  Brain,
  CheckCircle2,
  Eye,
  EyeOff,
  Lightbulb,
  Mic,
  RotateCcw,
  Save,
  Search,
  Ship,
  Sparkles,
  Target,
  TriangleAlert,
} from "lucide-react";
import {
  MerchantNavyHeader,
  MerchantNavyPetGuide,
  MerchantNavyTabs,
} from "@/components/merchant-navy/merchant-navy-ui";
import { askPet } from "@/components/practice/ask-pet";
import { Button, ButtonLink } from "@/components/ui/button";
import { PageLoader } from "@/components/ui/page-loader";
import { merchantNavyToneStyles, type Tone } from "@/components/merchant-navy/merchant-navy-ui";
import {
  clearMerchantNavyPrepDraft,
  loadMerchantNavyPrepDrafts,
  loadMerchantNavyPrepMastery,
  merchantNavyCompanies,
  merchantNavyCompanyTagsMatch,
  merchantNavyInterviewTracks,
  merchantNavyPrepQuestions,
  merchantNavyPrepQuestionsByTrack,
  saveMerchantNavyPrepDraft,
  saveMerchantNavyPrepMastery,
  type MerchantNavyInterviewTrack,
  type MerchantNavyPrepQuestion,
} from "@/lib/merchant-navy";
import { useMounted } from "@/lib/use-mounted";
import { cn } from "@/lib/utils";

const trackTone: Record<MerchantNavyInterviewTrack, Tone> = {
  "Non-technical": "lime",
  Technical: "sky",
};

const PAGE_SIZE = 12;
const STEPS = ["Intent", "Frame", "Your turn", "Compare"] as const;

type SourceFilter = "All" | "Curated" | "Company pack";

export function MerchantNavyInterviewPrep() {
  const mounted = useMounted();
  const searchParams = useSearchParams();
  const initialCompany = searchParams.get("company") ?? "All companies";
  const [track, setTrack] = useState<MerchantNavyInterviewTrack | null>(
    initialCompany !== "All companies" ? "Non-technical" : null,
  );
  const [topic, setTopic] = useState("All");
  const [company, setCompany] = useState(initialCompany);
  const [source, setSource] = useState<SourceFilter>("All");
  const [query, setQuery] = useState("");
  const [unpractisedOnly, setUnpractisedOnly] = useState(false);
  const [page, setPage] = useState(0);
  const [selectedId, setSelectedId] = useState("");
  const [step, setStep] = useState(0);
  const [drafts, setDrafts] = useState(() => loadMerchantNavyPrepDrafts());
  const [mastery, setMastery] = useState(() => loadMerchantNavyPrepMastery());
  const [draft, setDraft] = useState<{ id: string; value: string }>({ id: "", value: "" });
  const [showModel, setShowModel] = useState(false);

  const trackInfo = useMemo(
    () => merchantNavyInterviewTracks.find((item) => item.track === track) ?? null,
    [track],
  );
  const trackQuestions = useMemo(
    () => (track ? merchantNavyPrepQuestionsByTrack(track) : []),
    [track],
  );
  const companyOptions = useMemo(() => {
    const seen = new Set<string>();
    for (const company of merchantNavyCompanies) {
      if (trackQuestions.some((item) => merchantNavyCompanyTagsMatch(item.companies, company.shortName))) seen.add(company.shortName);
    }
    for (const item of trackQuestions) {
      for (const name of item.companies ?? []) seen.add(name);
    }
    return Array.from(seen).sort();
  }, [trackQuestions]);
  const topics = useMemo(() => {
    const base = trackInfo?.topics.map((item) => item.name) ?? [];
    const extras = Array.from(new Set(trackQuestions.map((item) => item.topic)));
    return Array.from(new Set([...base, ...extras])).filter((name) =>
      trackQuestions.some((item) => item.topic === name),
    ).sort();
  }, [trackInfo, trackQuestions]);
  const questions = useMemo(() => {
    const q = query.trim().toLowerCase();
    return trackQuestions.filter((item) => {
      if (topic !== "All" && item.topic !== topic) return false;
      if (company !== "All companies" && (item.companies?.length ?? 0) > 0 && !merchantNavyCompanyTagsMatch(item.companies, company)) return false;
      if (source !== "All" && (item.sourceKind ?? "Curated") !== source) return false;
      if (unpractisedOnly && (mastery[item.id] ?? 0) > 0) return false;
      if (q && !item.question.toLowerCase().includes(q) && !item.topic.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [company, mastery, query, source, topic, trackQuestions, unpractisedOnly]);
  const totalPages = Math.max(1, Math.ceil(questions.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages - 1);
  const pageQuestions = questions.slice(safePage * PAGE_SIZE, safePage * PAGE_SIZE + PAGE_SIZE);
  const active: MerchantNavyPrepQuestion | undefined =
    questions.find((item) => item.id === selectedId) ?? questions[0];
  const answer = draft.id === active?.id ? draft.value : active?.id ? drafts[active.id] ?? "" : "";
  const masteryLevel = active ? mastery[active.id] ?? 0 : 0;
  const practisedCount = useMemo(
    () => trackQuestions.filter((item) => (mastery[item.id] ?? 0) > 0).length,
    [mastery, trackQuestions],
  );

  const openingLine =
    active?.openingLine ??
    (active?.track === "Technical"
      ? "Start with one simple definition, then explain why it matters on ship."
      : "Start with one clear sentence. No long story, no memorised speech.");
  const closingLine =
    active?.closingLine ??
    (active?.track === "Technical"
      ? "Close by linking it to safety, correct procedure, or good watchkeeping."
      : "Close with what you learned or what you will do in that situation.");
  const deliveryTips =
    active?.sayItLike ?? ["30-45 seconds", "Slow and clear voice", "Simple words", "Honest tone, steady posture"];
  const practiceDrill =
    active?.practiceDrill ?? "Say it aloud twice: first with points in front of you, second without notes. Keep it under 45 seconds.";
  const shortVersion = active
    ? `${openingLine.replace(/^(Start with|Remember|Use this order|Pick one issue only|Answer honestly in one line|Give your day in 3 blocks|Say the order first|Give 3 causes quickly):\s*/i, "")} ${active.keyPoints.slice(0, 2).join(", ")}. ${closingLine.replace(/^(End with|End by naming which stroke gives useful power|Close with|End honestly):\s*/i, "")}`
    : "";

  function resetFilters() {
    setTopic("All");
    setCompany("All companies");
    setSource("All");
    setQuery("");
    setUnpractisedOnly(false);
    setPage(0);
    setSelectedId("");
    setStep(0);
    setShowModel(false);
  }

  function chooseTrack(next: MerchantNavyInterviewTrack) {
    setTrack(next);
    resetFilters();
  }

  function chooseQuestion(question: MerchantNavyPrepQuestion) {
    setSelectedId(question.id);
    setStep(0);
    setShowModel(false);
  }

  function updateAnswer(value: string) {
    if (!active) return;
    const clean = value.slice(0, 4000);
    setDraft({ id: active.id, value: clean });
    if (clean) {
      setDrafts(saveMerchantNavyPrepDraft(active.id, clean));
      return;
    }
    setDrafts(clearMerchantNavyPrepDraft(active.id));
  }

  function markPractised(level: number) {
    if (!active) return;
    setMastery(saveMerchantNavyPrepMastery(active.id, level));
  }

  function nextQuestion() {
    if (!questions.length) return;
    const index = questions.findIndex((item) => item.id === active?.id);
    const nextIndex = (index + 1) % questions.length;
    chooseQuestion(questions[nextIndex]);
    setPage(Math.floor(nextIndex / PAGE_SIZE));
  }

  if (!mounted) return <PageLoader label="Interview prep khul rahi hai" />;

  const nonTechCount = merchantNavyPrepQuestions.filter((item) => item.track === "Non-technical").length;
  const techCount = merchantNavyPrepQuestions.length - nonTechCount;
  const curatedCount = trackQuestions.filter((item) => item.sourceKind !== "Company pack").length;
  const packCount = trackQuestions.length - curatedCount;

  return (
    <div className="mx-auto max-w-6xl">
      <MerchantNavyHeader
        kicker="Interview prep"
        title={
          <>
            Build the answer <span className="serif italic">before the panel.</span>
          </>
        }
        body="Company-wise sponsorship interview questions, chapter-wise technical basics, and HR rounds. Learn intent, frame your answer, say it aloud, then polish with PET."
        actions={
          <>
            <ButtonLink className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold" href="/app/merchant-navy/interview/mock" variant="outline" size="md">
              <Mic className="h-4 w-4" /> Mock interview
            </ButtonLink>
            <ButtonLink className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold" href="/app/merchant-navy/companies" size="md">
              Company desks
            </ButtonLink>
          </>
        }
      />
      <MerchantNavyTabs active="/app/merchant-navy/interview-prep" />

      {!track ? (
        <section className="mt-6">
          <div className="ink-card p-5 sm:p-7">
            <p className="mono-label text-gold">First question</p>
            <h2 className="display mt-2 text-3xl sm:text-4xl">Panel ka andaaza kis tarah ka hai?</h2>
            <p className="mt-2 text-sm leading-relaxed text-paper/45">
              {merchantNavyPrepQuestions.length} questions ready: {nonTechCount} non-tech and {techCount} technical. Choose one lane. You can switch anytime.
            </p>
            <div className="mt-5 grid gap-3 md:grid-cols-2">
              {merchantNavyInterviewTracks.map((item) => {
                const style = merchantNavyToneStyles[trackTone[item.track]];
                const Icon = item.track === "Non-technical" ? Ship : Brain;
                return (
                  <button
                    key={item.track}
                    type="button"
                    onClick={() => chooseTrack(item.track)}
                    className="group flex min-h-[210px] flex-col rounded-[1.5rem] border border-foam/10 bg-[#111317] p-5 text-left text-foam transition hover:border-gold/45 hover:bg-[#0F1C2E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                  >
                    <span className={cn("grid h-11 w-11 place-items-center rounded-xl border", style.border, style.fainter, style.text)}>
                      <Icon className="h-5 w-5" strokeWidth={2.4} />
                    </span>
                    <p className="mono-label mt-5 text-gold">
                      {item.track === "Non-technical" ? `${nonTechCount} questions` : `${techCount} questions`}
                    </p>
                    <h3 className="display mt-1 text-3xl">{item.track}</h3>
                    <p className="mt-2 flex-1 text-xs leading-relaxed text-foam/60">{item.tagline}</p>
                    <span className="mt-4 inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-gold">
                      Open lane <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {[
              { icon: Target, title: "1. Read the intent", body: "Know what the panel is actually testing, not just the words." },
              { icon: BookOpen, title: "2. Build a 3-point frame", body: "One direct line, one real example, one safety or duty link." },
              { icon: Save, title: "3. Say it and track it", body: "Write it in your own voice, mark it practised, and come back." },
            ].map((item) => (
              <div key={item.title} className="ink-card p-4">
                <item.icon className="h-5 w-5 text-gold" />
                <p className="display mt-3 text-lg">{item.title}</p>
                <p className="mt-1 text-xs leading-relaxed text-paper/45">{item.body}</p>
              </div>
            ))}
          </div>
        </section>
      ) : (
        <>
          <section className="ink-card mt-6 p-4 sm:p-5">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <p className="mono-label text-gold">{track} lane • {curatedCount} curated + {packCount} company pack</p>
                <h2 className="display mt-1 text-2xl">{questions.length} questions in this view</h2>
                <p className="mt-1 text-xs text-paper/40">{practisedCount}/{trackQuestions.length} marked practised in this lane</p>
              </div>
              <Button className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold" variant="outline" size="sm" onClick={() => setTrack(null)}>
                <RotateCcw className="h-3.5 w-3.5" /> Change lane
              </Button>
            </div>
            <div className="mt-4 grid gap-3 md:grid-cols-[1fr_210px_170px]">
              <label className="relative block">
                <span className="sr-only">Search interview questions</span>
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-paper/35" />
                <input
                  type="search"
                  value={query}
                  onChange={(event) => { setQuery(event.target.value); setPage(0); setSelectedId(""); }}
                  placeholder="Search any question or topic..."
                  className="min-h-11 w-full rounded-xl border border-line bg-ink-2 pl-10 pr-4 text-sm text-paper placeholder:text-paper/30 focus:border-gold focus:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                />
              </label>
              <label className="block">
                <span className="sr-only">Filter by company</span>
                <select
                  value={company}
                  onChange={(event) => { setCompany(event.target.value); setPage(0); setSelectedId(""); }}
                  className="min-h-11 w-full rounded-xl border border-line bg-ink-2 px-3 text-sm text-paper focus:border-gold focus:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                >
                  <option value="All companies">All companies</option>
                  {companyOptions.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </label>
              <div className="flex gap-2">
                {(["All", "Curated", "Company pack"] as SourceFilter[]).map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => { setSource(item); setPage(0); setSelectedId(""); }}
                    aria-pressed={source === item}
                    className={cn(
                      "min-h-11 flex-1 rounded-xl border px-2 text-[10px] font-bold uppercase tracking-wider transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold",
                      source === item
                        ? "border-gold bg-gold text-ink"
                        : "border-line text-paper/45 hover:border-gold/50 hover:text-paper",
                    )}
                  >
                    {item === "Company pack" ? "Packs" : item}
                  </button>
                ))}
              </div>
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              {["All", ...topics].map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => { setTopic(item); setPage(0); setSelectedId(""); }}
                  aria-pressed={topic === item}
                  className={cn(
                    "min-h-10 rounded-full border px-3.5 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold",
                    topic === item
                      ? "border-gold bg-gold text-ink"
                      : "border-line text-paper/50 hover:border-gold/50 hover:text-paper",
                  )}
                >
                  {item}
                </button>
              ))}
              <button
                type="button"
                onClick={() => { setUnpractisedOnly((v) => !v); setPage(0); setSelectedId(""); }}
                aria-pressed={unpractisedOnly}
                className={cn(
                  "min-h-10 rounded-full border px-3.5 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold",
                  unpractisedOnly
                    ? "border-butter bg-butter text-ink"
                    : "border-line text-paper/50 hover:border-butter/50 hover:text-paper",
                )}
              >
                Unpractised first
              </button>
            </div>
          </section>

          <div className="mt-6 grid gap-4 lg:grid-cols-[0.8fr_1.2fr]">
            <section className="ink-card flex flex-col p-3 sm:p-4" aria-label="Question list">
              <div className="flex items-center justify-between gap-3 px-2">
                <p className="mono-label text-paper/30">Question bank</p>
                <p className="text-[11px] text-paper/30">Page {safePage + 1}/{totalPages}</p>
              </div>
              <div className="mt-3 space-y-2">
                {pageQuestions.map((question, offset) => {
                  const itemIndex = safePage * PAGE_SIZE + offset;
                  const level = mastery[question.id] ?? 0;
                  return (
                    <button
                      key={question.id}
                      type="button"
                      onClick={() => chooseQuestion(question)}
                      aria-pressed={active?.id === question.id}
                      className={cn(
                        "flex min-h-14 w-full items-start gap-3 rounded-xl border px-3 py-3 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold",
                        active?.id === question.id
                          ? "border-gold/55 bg-[#0F1C2E] text-paper"
                          : "border-foam/10 text-paper/55 hover:border-gold/40 hover:text-paper",
                      )}
                    >
                      <span className="mono-label shrink-0 text-paper/25">{String(itemIndex + 1).padStart(2, "0")}</span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-xs font-semibold leading-relaxed">{question.question}</span>
                        <span className="mt-1 flex flex-wrap items-center gap-1.5 text-[10px] text-paper/35">
                          <span>{question.topic}</span>
                          {question.sourceKind === "Company pack" ? <span className="rounded-full border border-sky/30 px-1.5 text-sky/70">Pack</span> : null}
                          {level > 0 ? <span className="text-gold">{level}/3 done</span> : null}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
              {!questions.length ? (
                <div className="p-6 text-center">
                  <p className="text-sm font-semibold text-paper/70">No questions in this view.</p>
                  <p className="mt-1 text-xs text-paper/40">Clear the search or switch filters.</p>
                </div>
              ) : null}
              <div className="mt-auto flex items-center justify-between gap-2 pt-4">
                <Button size="sm" variant="outline" onClick={() => setPage(Math.max(0, safePage - 1))} disabled={safePage === 0}>
                  Previous
                </Button>
                <Button size="sm" variant="outline" onClick={() => setPage(Math.min(totalPages - 1, safePage + 1))} disabled={safePage >= totalPages - 1}>
                  Next page <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </div>
            </section>

            {active ? (
              <div className="space-y-4">
                <section className="rounded-[1.5rem] border border-gold/25 bg-[#0F1C2E] p-4 sm:p-6">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap gap-1.5">
                      <span className="rounded-full border border-gold/40 bg-gold/10 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-gold">
                        {active.topic}
                      </span>
                      <span className="rounded-full border border-line px-3 py-1 text-[10px] text-paper/45">
                        {active.sourceKind ?? "Curated"}
                      </span>
                      {(active.companies ?? []).slice(0, 3).map((c) => (
                        <span key={c} className="rounded-full border border-sky/30 px-2.5 py-1 text-[10px] text-sky/70">{c}</span>
                      ))}
                      {(active.companies ?? []).length > 3 ? (
                        <span className="rounded-full border border-line px-2 py-1 text-[10px] text-paper/35">+{active.companies!.length - 3}</span>
                      ) : null}
                    </div>
                    <span className="text-[11px] text-paper/30">{track} · {active.id}</span>
                  </div>
                  <h2 className="display mt-4 text-2xl leading-snug sm:text-3xl">{active.question}</h2>
                  <p className="mt-3 text-xs leading-relaxed text-paper/45">{active.whyAsked}</p>

                  <div className="mt-5 flex flex-wrap gap-2" role="tablist" aria-label="Teaching steps">
                    {STEPS.map((name, index) => (
                      <button
                        key={name}
                        type="button"
                        role="tab"
                        aria-selected={step === index}
                        onClick={() => setStep(index)}
                        className={cn(
                          "min-h-10 rounded-full border px-3.5 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold",
                          step === index
                            ? "border-gold bg-gold text-ink"
                            : "border-line text-paper/50 hover:border-gold/50 hover:text-paper",
                        )}
                      >
                        {index + 1}. {name}
                      </button>
                    ))}
                  </div>

                  {step === 0 ? (
                    <div className="mt-4 rounded-[1.25rem] border-2 border-ink p-4" style={{ backgroundColor: "rgba(244,211,94,0.08)" }}>
                      <p className="mono-label flex items-center gap-1.5 text-butter">
                        <Eye className="h-3.5 w-3.5" /> Interviewer mindset
                      </p>
                      <ul className="mt-2 space-y-1.5">
                        {active.interviewerMindset.map((item) => (
                          <li key={item} className="flex items-start gap-2 text-xs leading-relaxed text-paper/60">
                            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-butter" />
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}

                  {step === 1 ? (
                    <div className="mt-4 space-y-3">
                      <div className="grid gap-3 sm:grid-cols-2">
                        <div className="rounded-2xl border border-gold/30 bg-gold/[0.06] p-4">
                          <p className="mono-label text-gold">Start with</p>
                          <p className="mt-2 text-sm leading-relaxed text-paper/70">{openingLine}</p>
                        </div>
                        <div className="rounded-2xl border border-sky/30 bg-sky/[0.06] p-4">
                          <p className="mono-label text-sky">End with</p>
                          <p className="mt-2 text-sm leading-relaxed text-paper/70">{closingLine}</p>
                        </div>
                      </div>
                      <div className="grid gap-4 md:grid-cols-2">
                        <div>
                          <p className="mono-label text-gold">How to create the answer</p>
                          <ol className="mt-2 space-y-2">
                            {active.answerShape.map((item, index) => (
                              <li key={item} className="flex items-start gap-2 text-xs leading-relaxed text-paper/60">
                                <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-gold text-[10px] font-bold text-ink">
                                  {index + 1}
                                </span>
                                {item}
                              </li>
                            ))}
                          </ol>
                        </div>
                        <div>
                          <p className="mono-label text-sky">Points to hit</p>
                          <div className="mt-2 flex flex-wrap gap-1.5">
                            {active.keyPoints.map((item) => (
                              <span key={item} className="rounded-full border border-sky/30 bg-sky/10 px-2.5 py-1 text-[10px] text-sky">
                                {item}
                              </span>
                            ))}
                          </div>
                          <p className="mono-label mt-4 text-berry">Avoid this</p>
                          <ul className="mt-2 space-y-1.5">
                            {active.commonMistakes.map((item) => (
                              <li key={item} className="flex items-start gap-2 text-[11px] leading-relaxed text-paper/45">
                                <TriangleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-berry" />
                                {item}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                      <div className="rounded-2xl border border-butter/20 bg-butter/[0.05] p-4">
                        <p className="mono-label text-butter">How to say it</p>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {deliveryTips.map((item) => (
                            <span key={item} className="rounded-full border border-line px-2.5 py-1 text-[10px] text-paper/60">
                              {item}
                            </span>
                          ))}
                        </div>
                        <p className="mt-3 text-xs leading-relaxed text-paper/50">
                          <span className="font-semibold text-paper/70">Practice drill:</span> {practiceDrill}
                        </p>
                        <div className="mt-3 rounded-xl border border-butter/20 bg-butter/[0.05] p-3">
                          <p className="text-[10px] font-bold uppercase tracking-wider text-butter/80">20-second version</p>
                          <p className="mt-1 text-xs leading-relaxed text-paper/65">{shortVersion}</p>
                        </div>
                      </div>
                    </div>
                  ) : null}

                  {step === 2 ? (
                    <div className="mt-4">
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <p className="mono-label text-gold">Answer workspace</p>
                          <h3 className="display mt-1 text-xl">Write it like you would say it.</h3>
                        </div>
                        <span className="mono-label text-paper/25" aria-live="polite">Saved on this device</span>
                      </div>
                      <label className="sr-only" htmlFor="prep-answer">Your answer</label>
                      <textarea
                        id="prep-answer"
                        value={answer}
                        onChange={(event) => updateAnswer(event.target.value)}
                        placeholder="Start with one line. Then add 2-3 points. Keep it honest."
                        className="mt-4 min-h-40 w-full rounded-2xl border border-line bg-ink-2 p-4 text-sm leading-relaxed text-paper outline-none focus:border-gold focus-visible:ring-2 focus-visible:ring-gold"
                      />
                      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                        <span className="text-[11px] text-paper/30">{answer.length}/4000 characters</span>
                        <div className="flex flex-wrap gap-2">
                          <Button className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold" variant="ghost" size="sm" onClick={() => updateAnswer("")} disabled={!answer}>
                            <RotateCcw className="h-3.5 w-3.5" /> Clear
                          </Button>
                          <Button
                            className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                            variant="outline"
                            size="sm"
                            onClick={() =>
                              askPet({
                                prompt: `Polish this Merchant Navy ${track} interview answer without making it fake. Question: ${active.question}. My answer: ${answer.slice(0, 1200)}`,
                                subject: "Merchant Navy",
                                topic: active.topic,
                              })
                            }
                            disabled={answer.trim().length < 10}
                          >
                            <Sparkles className="h-3.5 w-3.5" /> PET polish
                          </Button>
                          <Button className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold" size="sm" onClick={() => { markPractised(Math.max(1, masteryLevel)); setStep(3); }}>
                            <CheckCircle2 className="h-3.5 w-3.5" /> Done, check frame
                          </Button>
                        </div>
                      </div>
                    </div>
                  ) : null}

                  {step === 3 ? (
                    <div className="mt-4 space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <p className="mono-label text-tangerine">Reference frame</p>
                          <h3 className="display mt-1 text-xl">Use it to compare, not to memorise.</h3>
                        </div>
                        <Button className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold" variant="outline" size="sm" onClick={() => setShowModel((value) => !value)}>
                          {showModel ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                          {showModel ? "Hide" : "Show model answer"}
                        </Button>
                      </div>
                      {showModel ? (
                        <div className="rounded-2xl border border-line bg-paper/[0.03] p-4">
                          <p className="text-sm leading-relaxed text-paper/70">{active.modelAnswer}</p>
                          <div className="mt-4 border-t border-line pt-3">
                            <p className="mono-label flex items-center gap-1.5 text-sky">
                              <Lightbulb className="h-3.5 w-3.5" /> If they push further
                            </p>
                            <ul className="mt-2 space-y-1.5">
                              {active.followUps.map((item) => (
                                <li key={item} className="text-xs leading-relaxed text-paper/50">• {item}</li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      ) : (
                        <p className="text-xs leading-relaxed text-paper/35">
                          Try your own answer first. Reveal the model only to find missing points.
                        </p>
                      )}
                      <div className="rounded-2xl border border-gold/20 bg-paper/[0.03] p-4">
                        <p className="mono-label text-gold">Mark your practice level</p>
                        <p className="mt-1 text-xs text-paper/45">Come back to level 0 questions first next time.</p>
                        <div className="mt-3 flex flex-wrap gap-2">
                          {[
                            { level: 0, label: "Reset" },
                            { level: 1, label: "Heard it" },
                            { level: 2, label: "Said it" },
                            { level: 3, label: "Ready for panel" },
                          ].map((item) => (
                            <button
                              key={item.level}
                              type="button"
                              onClick={() => markPractised(item.level)}
                              aria-pressed={masteryLevel === item.level}
                              className={cn(
                                "min-h-10 rounded-full border px-3.5 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold",
                                masteryLevel === item.level
                                  ? "border-gold bg-gold text-ink"
                                  : "border-line text-paper/50 hover:border-gold/50 hover:text-paper",
                              )}
                            >
                              {item.label}
                            </button>
                          ))}
                        </div>
                      </div>
                      <Button className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold" size="sm" onClick={nextQuestion}>
                        Next question <ArrowRight className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  ) : null}
                </section>

                <div className="grid min-w-0 gap-4">
                  <MerchantNavyPetGuide
                    title="Turn notes into your voice."
                    body="PET can simplify a question, quiz you on follow-ups, or challenge a weak answer. Keep asking until the points stick."
                    prompt={active.petPrompt}
                    actions={active.followUps.slice(0, 2).map((item) => ({ label: item.slice(0, 34), prompt: item }))}
                    tone={trackTone[track]}
                  />
                  <section className="flex min-w-0 flex-col justify-between gap-4 rounded-[1.5rem] border border-foam/10 bg-[#111317] p-5 sm:p-6">
                    <div>
                      <p className="mono-label text-gold">Ready to test it?</p>
                      <h2 className="display mt-1 text-2xl">Mock interview is the next step.</h2>
                      <p className="mt-2 text-xs leading-relaxed text-foam/60">
                        Prep teaches the frame. Mock puts you on the spot and PET rates the answer with strengths and gaps.
                      </p>
                    </div>
                    <ButtonLink href="/app/merchant-navy/interview/mock" size="md" className="self-start bg-lime text-ink hover:bg-lime/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold">
                      <Mic className="h-4 w-4" /> Start mock
                    </ButtonLink>
                  </section>
                </div>
              </div>
            ) : (
              <section className="ink-card p-8 text-center">
                <CheckCircle2 className="mx-auto h-8 w-8 text-gold" />
                <p className="display mt-3 text-2xl">Pick a question from the bank.</p>
                <p className="mt-2 text-xs text-paper/40">The answer frame will open here.</p>
              </section>
            )}
          </div>
        </>
      )}
    </div>
  );
}
