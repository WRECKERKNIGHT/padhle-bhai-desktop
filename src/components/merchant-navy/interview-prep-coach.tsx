"use client";

import { useMemo, useState } from "react";
import { ArrowRight, Brain, CheckCircle2, Eye, EyeOff, Lightbulb, Mic, RotateCcw, Save, Ship, Sparkles, Target, TriangleAlert } from "lucide-react";
import {
  MerchantNavyHeader,
  MerchantNavyPetGuide,
  MerchantNavyTabs,
} from "@/components/merchant-navy/merchant-navy-ui";
import { askPet } from "@/components/practice/ask-pet";
import { Button, ButtonLink } from "@/components/ui/button";
import { PageLoader } from "@/components/ui/page-loader";
import { toneStyles, type Tone } from "@/lib/accents";
import {
  clearMerchantNavyPrepDraft,
  loadMerchantNavyPrepDrafts,
  merchantNavyInterviewTracks,
  merchantNavyPrepQuestions,
  merchantNavyPrepQuestionsByTrack,
  saveMerchantNavyPrepDraft,
  type MerchantNavyInterviewTrack,
  type MerchantNavyPrepQuestion,
} from "@/lib/merchant-navy";
import { useMounted } from "@/lib/use-mounted";
import { cn } from "@/lib/utils";

const trackTone: Record<MerchantNavyInterviewTrack, Tone> = {
  "Non-technical": "lime",
  Technical: "sky",
};

export function MerchantNavyInterviewPrep() {
  const mounted = useMounted();
  const [track, setTrack] = useState<MerchantNavyInterviewTrack | null>(null);
  const [topic, setTopic] = useState("All");
  const [selectedId, setSelectedId] = useState("");
  const [drafts, setDrafts] = useState(() => loadMerchantNavyPrepDrafts());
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
  const topics = useMemo(() => trackInfo?.topics.map((item) => item.name) ?? [], [trackInfo]);
  const questions = useMemo(
    () => (topic === "All" ? trackQuestions : trackQuestions.filter((item) => item.topic === topic)),
    [trackQuestions, topic],
  );
  const active: MerchantNavyPrepQuestion | undefined =
    questions.find((item) => item.id === selectedId) ?? questions[0];
  const answer = draft.id === active?.id ? draft.value : active?.id ? drafts[active.id] ?? "" : "";

  function chooseTrack(next: MerchantNavyInterviewTrack) {
    setTrack(next);
    setTopic("All");
    setSelectedId("");
    setShowModel(false);
  }

  function chooseTopic(next: string) {
    setTopic(next);
    setSelectedId("");
    setShowModel(false);
  }

  function chooseQuestion(question: MerchantNavyPrepQuestion) {
    setSelectedId(question.id);
    setShowModel(false);
  }

  function updateAnswer(value: string) {
    if (!active) return;
    const clean = value.slice(0, 4000);
    setDraft({ id: active.id, value: clean });
    if (clean) {
      const next = { ...drafts, [active.id]: clean };
      setDrafts(next);
      saveMerchantNavyPrepDraft(active.id, clean);
      return;
    }
    setDrafts(clearMerchantNavyPrepDraft(active.id));
  }

  function nextQuestion() {
    if (!questions.length) return;
    const index = questions.findIndex((item) => item.id === active?.id);
    chooseQuestion(questions[(index + 1) % questions.length]);
  }

  function clearAnswer() {
    if (!active) return;
    updateAnswer("");
  }

  if (!mounted) return <PageLoader label="Interview prep khul rahi hai" />;

  const nonTechCount = merchantNavyPrepQuestions.filter((item) => item.track === "Non-technical").length;
  const techCount = merchantNavyPrepQuestions.length - nonTechCount;

  return (
    <div className="mx-auto max-w-6xl">
      <MerchantNavyHeader
        kicker="Interview prep"
        title={
          <>
            Build the answer <span className="serif italic">before the panel.</span>
          </>
        }
        body="Two lanes: non-tech and technical. Pick one, learn what the interviewer is actually checking, frame your answer, then write it in your own words."
        actions={
          <>
            <ButtonLink className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime" href="/app/merchant-navy/interview/mock" variant="outline" size="md">
              <Mic className="h-4 w-4" /> Mock interview
            </ButtonLink>
            <ButtonLink className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime" href="/app/merchant-navy/companies" size="md">
              Company desks
            </ButtonLink>
          </>
        }
      />
      <MerchantNavyTabs active="/app/merchant-navy/interview-prep" />

      {!track ? (
        <section className="mt-6">
          <div className="ink-card p-5 sm:p-7">
            <p className="mono-label text-lime">First question</p>
            <h2 className="display mt-2 text-3xl sm:text-4xl">Panel ka andaaza kis tarah ka hai?</h2>
            <p className="mt-2 text-sm leading-relaxed text-paper/45">
              Choose one lane. You can switch anytime. Start with the lane that scares you more.
            </p>
            <div className="mt-5 grid gap-3 md:grid-cols-2">
              {merchantNavyInterviewTracks.map((item) => {
                const style = toneStyles[trackTone[item.track]];
                const Icon = item.track === "Non-technical" ? Ship : Brain;
                return (
                  <button
                    key={item.track}
                    type="button"
                    onClick={() => chooseTrack(item.track)}
                    className={cn(
                      "group flex min-h-[210px] flex-col rounded-[1.5rem] border-2 border-ink p-5 text-left text-ink transition hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-paper",
                      style.bg,
                      style.solidShadow,
                    )}
                  >
                    <span className="grid h-11 w-11 place-items-center rounded-xl border-2 border-ink bg-paper/55">
                      <Icon className="h-5 w-5" strokeWidth={2.4} />
                    </span>
                    <p className="mono-label mt-5 text-ink/55">
                      {item.track === "Non-technical" ? `${nonTechCount} questions` : `${techCount} questions`}
                    </p>
                    <h3 className="display mt-1 text-3xl">{item.track}</h3>
                    <p className="mt-2 flex-1 text-xs leading-relaxed text-ink/70">{item.tagline}</p>
                    <span className="mt-4 inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider">
                      Open lane <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {[
              { icon: Target, title: "Read the intent", body: "Know why the panel asks, not just what to say." },
              { icon: Sparkles, title: "Frame in points", body: "One line answer, three clean points, honest close." },
              { icon: Save, title: "Keep your draft", body: "Your answer stays on this device as you type." },
            ].map((item) => (
              <div key={item.title} className="ink-card p-4">
                <item.icon className="h-5 w-5 text-lime" />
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
                <p className="mono-label text-lime">{track} lane</p>
                <h2 className="display mt-1 text-2xl">{questions.length} questions in this view</h2>
              </div>
              <Button className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime" variant="outline" size="sm" onClick={() => setTrack(null)}>
                <RotateCcw className="h-3.5 w-3.5" /> Change lane
              </Button>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {["All", ...topics].map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => chooseTopic(item)}
                  aria-pressed={topic === item}
                  className={cn(
                    "min-h-10 rounded-full border px-3.5 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime",
                    topic === item
                      ? "border-lime bg-lime text-ink"
                      : "border-line text-paper/50 hover:border-lime/50 hover:text-paper",
                  )}
                >
                  {item}
                </button>
              ))}
            </div>
          </section>

          <div className="mt-6 grid gap-4 lg:grid-cols-[0.8fr_1.2fr]">
            <section className="ink-card max-h-[720px] overflow-y-auto p-3 sm:p-4" aria-label="Question list">
              <p className="mono-label px-2 text-paper/30">Question bank</p>
              <div className="mt-3 space-y-2">
                {questions.map((question, index) => (
                  <button
                    key={question.id}
                    type="button"
                    onClick={() => chooseQuestion(question)}
                    aria-pressed={active?.id === question.id}
                    className={cn(
                      "flex min-h-14 w-full items-start gap-3 rounded-xl border px-3 py-3 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime",
                      active?.id === question.id
                        ? "border-lime bg-lime/10 text-paper"
                        : "border-line text-paper/55 hover:border-lime/40 hover:text-paper",
                    )}
                  >
                    <span className="mono-label shrink-0 text-paper/25">{String(index + 1).padStart(2, "0")}</span>
                    <span className="text-xs font-semibold leading-relaxed">{question.question}</span>
                  </button>
                ))}
              </div>
              {!questions.length ? (
                <div className="p-6 text-center">
                  <p className="text-sm font-semibold text-paper/70">No questions in this topic.</p>
                  <p className="mt-1 text-xs text-paper/40">Pick another topic above.</p>
                </div>
              ) : null}
            </section>

            {active ? (
              <div className="space-y-4">
                <section className="ink-card p-4 sm:p-6">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="rounded-full border border-lime/40 bg-lime/10 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-lime">
                      {active.topic}
                    </span>
                    <span className="text-[11px] text-paper/30">{track} · {active.id}</span>
                  </div>
                  <h2 className="display mt-4 text-2xl leading-snug sm:text-3xl">{active.question}</h2>
                  <p className="mt-3 text-xs leading-relaxed text-paper/45">{active.whyAsked}</p>

                  <div className="mt-5 rounded-[1.25rem] border-2 border-ink p-4" style={{ backgroundColor: "rgba(244,211,94,0.08)" }}>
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

                  <div className="mt-5 grid gap-4 md:grid-cols-2">
                    <div>
                      <p className="mono-label text-lime">How to create the answer</p>
                      <ol className="mt-2 space-y-2">
                        {active.answerShape.map((item, index) => (
                          <li key={item} className="flex items-start gap-2 text-xs leading-relaxed text-paper/60">
                            <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-lime text-[10px] font-bold text-ink">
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
                </section>

                <section className="ink-card p-4 sm:p-6">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="mono-label text-lime">Answer workspace</p>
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
                    className="mt-4 min-h-40 w-full rounded-2xl border border-line bg-ink-2 p-4 text-sm leading-relaxed text-paper outline-none focus:border-lime focus-visible:ring-2 focus-visible:ring-lime"
                  />
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                    <span className="text-[11px] text-paper/30">{answer.length}/4000 characters</span>
                    <div className="flex flex-wrap gap-2">
                      <Button className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime" variant="ghost" size="sm" onClick={clearAnswer} disabled={!answer}>
                        <RotateCcw className="h-3.5 w-3.5" /> Clear
                      </Button>
                      <Button className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime"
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
                      <Button className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime" size="sm" onClick={nextQuestion}>
                        Next question <ArrowRight className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                </section>

                <section className="ink-card p-4 sm:p-6">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="mono-label text-tangerine">Reference answer</p>
                      <h3 className="display mt-1 text-xl">Use it to compare, not to memorise.</h3>
                    </div>
                    <Button className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime" variant="outline" size="sm" onClick={() => setShowModel((value) => !value)}>
                      {showModel ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                      {showModel ? "Hide" : "Show model answer"}
                    </Button>
                  </div>
                  {showModel ? (
                    <div className="mt-4 rounded-2xl border border-line bg-paper/[0.03] p-4">
                      <p className="text-sm leading-relaxed text-paper/70">{active.modelAnswer}</p>
                      <div className="mt-4 border-t border-line pt-3">
                        <p className="mono-label flex items-center gap-1.5 text-sky">
                          <Lightbulb className="h-3.5 w-3.5" /> If they push further
                        </p>
                        <ul className="mt-2 space-y-1.5">
                          {active.followUps.map((item) => (
                            <li key={item} className="text-xs leading-relaxed text-paper/50">· {item}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  ) : (
                    <p className="mt-4 text-xs leading-relaxed text-paper/35">
                      Try your own answer first. Reveal the model only to find missing points.
                    </p>
                  )}
                </section>
              </div>
            ) : (
              <section className="ink-card p-8 text-center">
                <CheckCircle2 className="mx-auto h-8 w-8 text-lime" />
                <p className="display mt-3 text-2xl">Pick a question from the bank.</p>
                <p className="mt-2 text-xs text-paper/40">The answer frame will open here.</p>
              </section>
            )}
          </div>

          <div className="mt-6 grid gap-4 lg:grid-cols-[1fr_1fr]">
            <MerchantNavyPetGuide
              title="Turn notes into your voice."
              body="PET can simplify a question, quiz you on follow-ups, or challenge a weak answer. Keep asking until the points stick."
              prompt={active ? active.petPrompt : `Teach me how to answer ${track} Merchant Navy interview questions.`}
              actions={active ? active.followUps.slice(0, 2).map((item) => ({ label: item.slice(0, 34), prompt: item })) : []}
              tone={trackTone[track]}
            />
            <section className="ink-card flex flex-col justify-between p-5">
              <div>
                <p className="mono-label text-lime">Ready to test it?</p>
                <h2 className="display mt-1 text-2xl">Mock interview is the next step.</h2>
                <p className="mt-2 text-xs leading-relaxed text-paper/45">
                  Prep teaches the frame. Mock puts you on the spot and PET rates the answer with strengths and gaps.
                </p>
              </div>
              <ButtonLink href="/app/merchant-navy/interview/mock" size="md" className="mt-5 self-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime">
                <Mic className="h-4 w-4" /> Start mock
              </ButtonLink>
            </section>
          </div>
        </>
      )}
    </div>
  );
}
