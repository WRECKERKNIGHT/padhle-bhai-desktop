"use client";

import { useState } from "react";
import { Anchor, BadgeCheck, BookOpen, Brain, Building2, CalendarDays, ClipboardCheck, GraduationCap, HelpCircle, Mic, NotebookPen, Ship, Target } from "lucide-react";
import {
  MerchantNavyHeader,
  MerchantNavyLaneCard,
  MerchantNavyOfficialLink,
  MerchantNavyPetGuide,
  MerchantNavySetupCard,
  MerchantNavyStatusPill,
  MerchantNavyTabs,
  MerchantNavyTipStrip,
} from "@/components/merchant-navy/merchant-navy-ui";
import { ButtonLink } from "@/components/ui/button";
import { PageLoader } from "@/components/ui/page-loader";
import { VividStat, VividStatGrid } from "@/components/ui/vivid";
import {
  loadMerchantNavyInterviewHistory,
  merchantNavyColleges,
  merchantNavyCompanies,
  merchantNavyInterviewTips,
  merchantNavyPrepQuestions,
  merchantNavyWrittenQuestions,
  type MerchantNavyInterviewRecord,
} from "@/lib/merchant-navy";
import { merchantNavyStudySyllabus } from "@/lib/merchant-navy-study-guide";
import { useStore } from "@/lib/store";
import { useMounted } from "@/lib/use-mounted";

const lanes = [
  {
    href: "/app/merchant-navy/eligibility",
    title: "Eligibility",
    body: "Check your subject stream, marks, age and medical readiness before you spend a single rupee.",
    icon: BadgeCheck,
    tone: "butter" as const,
    meta: "Start here",
  },
  {
    href: "/app/merchant-navy/interview-prep",
    title: "Interview prep",
    body: "Pick tech or non-tech, learn how to frame answers, then write your own in the workspace.",
    icon: Brain,
    tone: "sky" as const,
    meta: `${merchantNavyPrepQuestions.length} questions`,
  },
  {
    href: "/app/merchant-navy/interview/mock",
    title: "Mock interview",
    body: "Answer real sponsor questions. PET rates the structure, keywords and safety sense.",
    icon: Mic,
    tone: "mint" as const,
    meta: "PET rated",
  },
  {
    href: "/app/merchant-navy/written",
    title: "Mock Test (IMU-CET)",
    body: "Full syllabus or custom IMU-CET style mock with answer check and end analysis.",
    icon: ClipboardCheck,
    tone: "tangerine" as const,
    meta: `${merchantNavyWrittenQuestions.length} MCQs`,
  },
  {
    href: "/app/merchant-navy/study",
    title: "Study guide",
    body: "Subject priorities, a 10-month roadmap, maritime quick facts and essay prompts — built from your prep material.",
    icon: NotebookPen,
    tone: "sky" as const,
    meta: `${merchantNavyStudySyllabus.length} topics`,
  },
  {
    href: "/app/merchant-navy/companies",
    title: "Company desks",
    body: "Track sponsor companies, selection steps and interview focus for your batch.",
    icon: Building2,
    tone: "butter" as const,
    meta: "Official links",
  },
  {
    href: "/app/merchant-navy/colleges",
    title: "College routes",
    body: "Compare institutes by course, location, batch and admission route.",
    icon: GraduationCap,
    tone: "butter" as const,
    meta: `${merchantNavyColleges.length} routes`,
  },
  {
    href: "/app/merchant-navy/forms",
    title: "August forms",
    body: "Checklist for IMU-CET, company forms and college forms with your own fee totals.",
    icon: CalendarDays,
    tone: "berry" as const,
    meta: "Fee tracker",
  },
  {
    href: "/app/merchant-navy/doubts",
    title: "Navy doubts",
    body: "Medical, fees, bonds, documents and life at sea — answered without agent nonsense.",
    icon: HelpCircle,
    tone: "berry" as const,
    meta: "16 FAQs",
  },
  {
    href: "/exams/imucet",
    title: "IMU-CET paper",
    body: "Keep the written entrance paper in the same loop as your sponsorship prep.",
    icon: BookOpen,
    tone: "mint" as const,
    meta: "Exam desk",
  },
  {
    href: "/ship-3d/",
    title: "3D Ship Explorer",
    body: "Walk a real bulk carrier, container ship, oil tanker, LNG carrier or general cargo vessel. Inspect labelled parts and the bridge.",
    icon: Ship,
    tone: "sky" as const,
    meta: "5 vessels",
  },
];

export default function MerchantNavyHubPage() {
  const mounted = useMounted();
  const profile = useStore((state) => state.profile);
  const [history] = useState<MerchantNavyInterviewRecord[]>(() => loadMerchantNavyInterviewHistory());

  if (!mounted) return <PageLoader label="Merchant Navy control room khul raha hai" />;

  const wrongExam = profile && profile.exam !== "imucet";

  return (
    <div className="mx-auto max-w-6xl bg-navy text-foam">
      <MerchantNavyHeader
        kicker="Merchant Mittar · Merchant Navy"
        title={
          <>
            Sponsorship <span className="serif italic">without the noise.</span>
          </>
        }
        body="One place for IMU-CET, company forms, interviews, medical doubts and the first contract. Pick your batch, then let PET keep you moving."
        actions={
          <>
            <ButtonLink href="/app/merchant-navy/interview-prep" size="md" className="bg-gold text-navy hover:bg-gold/90">
              <Brain className="h-4 w-4" /> Prepare answers
            </ButtonLink>
            <ButtonLink href="/merchant-navy" variant="outline" size="md" className="border-foam/40 text-foam hover:border-gold hover:text-gold">
              Public guide
            </ButtonLink>
          </>
        }
      />
      <MerchantNavyTabs active="/app/merchant-navy" />

      {wrongExam ? (
        <div className="mt-4 flex flex-col gap-3 rounded-[1.25rem] border-2 border-gold/40 bg-navy-2 p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs leading-relaxed text-foam/60">
            Your profile is on {profile.exam}. Switch to Merchant Navy in onboarding to see this lane in your nav.
          </p>
          <ButtonLink href="/start" variant="outline" size="sm" className="border-foam/40 text-foam hover:border-gold hover:text-gold">
            Switch exam
          </ButtonLink>
        </div>
      ) : null}

      <VividStatGrid className="mt-6">
        <VividStat tone="butter" icon={Building2} value={`${merchantNavyCompanies.length}`} label="Company desks" hint="Official links" className="border-navy shadow-[5px_5px_0_0_#F4C95D]" />
        <VividStat tone="sky" icon={Brain} value={`${merchantNavyPrepQuestions.length}`} label="Prep questions" hint="Tech + non-tech" className="border-navy shadow-[5px_5px_0_0_#F4C95D]" />
        <VividStat tone="mint" icon={ClipboardCheck} value={`${merchantNavyWrittenQuestions.length}`} label="Mock test bank" hint="All topics" className="border-navy shadow-[5px_5px_0_0_#F4C95D]" />
        <VividStat tone="tangerine" icon={Target} value={`${history.length}`} label="Answers practised" hint="On this device" className="border-navy shadow-[5px_5px_0_0_#F4C95D]" />
        <VividStat tone="butter" icon={Anchor} value={`${merchantNavyColleges.length}`} label="College routes" hint="Compare intake" className="border-navy shadow-[5px_5px_0_0_#F4C95D]" />
        <VividStat tone="berry" icon={CalendarDays} value="August" label="Form checklist" hint="Fees you enter" className="border-navy shadow-[5px_5px_0_0_#F4C95D]" />
      </VividStatGrid>

      <div className="mt-6 grid gap-4 lg:grid-cols-[1.25fr_0.75fr]">
        <MerchantNavySetupCard />
        <MerchantNavyPetGuide
          title="PET is the mentor for this lane."
          body="Ask anything — sponsorship, medical, fees, confidence or why a company asks a question. It opens the same pet chat you already use."
          prompt="I am preparing for Merchant Navy. Give me a 7-day plan for sponsorship forms, IMU-CET and interview practice."
          actions={[
            { label: "Plan my batch", prompt: "Make a Merchant Navy prep plan for my batch and year." },
            { label: "Explain sponsorship", prompt: "Explain Merchant Navy sponsorship in simple Hinglish." },
            { label: "Fix my intro", prompt: "Help me write a 60-second Merchant Navy interview introduction." },
          ]}
          tone="sky"
        />
      </div>

      <section className="mt-8">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="mono-label text-gold">Pick one lane</p>
            <h2 className="display mt-1 text-3xl">What do you want to fix first?</h2>
          </div>
          <span className="hidden text-xs text-foam/35 sm:block">Everything stays on this device.</span>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {lanes.map((lane) => (
            <MerchantNavyLaneCard key={lane.href} {...lane} />
          ))}
        </div>
      </section>

      <section className="mt-8 grid gap-4 lg:grid-cols-[1fr_1fr]">
        <div className="rounded-[1.5rem] border-2 border-gold/30 bg-navy-2 p-4 sm:p-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="mono-label text-gold">Latest practice</p>
              <h2 className="display mt-1 text-2xl">Interview history</h2>
            </div>
            <ButtonLink href="/app/merchant-navy/interview/mock" variant="ghost" size="sm" className="text-foam/65 hover:text-gold">
              Practise <Anchor className="h-3.5 w-3.5" />
            </ButtonLink>
          </div>
          {history.length ? (
            <div className="mt-4 space-y-2">
              {history.slice(0, 4).map((record) => (
                <div key={record.id} className="rounded-xl border border-gold/20 bg-navy/60 p-3">
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-xs font-semibold leading-snug text-foam/80">{record.question}</p>
                    <span className="rounded-full bg-gold px-2 py-0.5 text-[10px] font-bold text-navy">{record.score}/10</span>
                  </div>
                  <p className="mt-1.5 line-clamp-2 text-[11px] leading-relaxed text-foam/45">{record.answer}</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-4 rounded-xl border border-dashed border-gold/25 p-6 text-center">
              <p className="text-sm font-semibold text-foam/75">No answers yet.</p>
              <p className="mt-1 text-xs leading-relaxed text-foam/45">
                One answer a day beats ten notes. Start with the warm-up question.
              </p>
            </div>
          )}
        </div>

        <div className="rounded-[1.5rem] border-2 border-gold/30 bg-navy-2 p-4 sm:p-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="mono-label text-gold">Official desks</p>
              <h2 className="display mt-1 text-2xl">Forms change. Links don&apos;t lie.</h2>
            </div>
            <ButtonLink href="/app/merchant-navy/forms" variant="ghost" size="sm" className="text-foam/65 hover:text-gold">
              Form tracker
            </ButtonLink>
          </div>
          <div className="mt-4 space-y-2">
            {merchantNavyCompanies.slice(0, 6).map((company) => (
              <div key={company.id} className="flex items-center justify-between gap-3 rounded-xl border border-gold/20 bg-navy/60 px-3 py-2.5">
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-foam/80">{company.shortName}</p>
                  <p className="truncate text-[10px] text-foam/40">{company.category}</p>
                </div>
                <MerchantNavyStatusPill status={company.formStatus} />
              </div>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {merchantNavyCompanies[12]?.url ? (
              <MerchantNavyOfficialLink href={merchantNavyCompanies[12].url} label="IMU admissions" />
            ) : null}
          </div>
        </div>
      </section>

      <MerchantNavyTipStrip tips={merchantNavyInterviewTips} />
    </div>
  );
}
