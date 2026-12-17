import type { Metadata } from "next";
import Link from "next/link";
import {
  Anchor,
  ArrowRight,
  BadgeCheck,
  BookOpen,
  Brain,
  Building2,
  CalendarDays,
  ClipboardCheck,
  ExternalLink,
  HelpCircle,
  Mic,
  Ship,
  Sparkles,
} from "lucide-react";
import { SiteHeader } from "@/components/public/site-header";
import { ButtonLink } from "@/components/ui/button";
import { VividPanel, VividStat, VividStatGrid } from "@/components/ui/vivid";
import { examDisclaimer } from "@/lib/content";
import {
  merchantNavyAugustForms,
  merchantNavyColleges,
  merchantNavyCompanies,
  merchantNavyDoubts,
  merchantNavyPrepQuestions,
  merchantNavyWrittenQuestions,
} from "@/lib/merchant-navy";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://padhle-bhai-three.vercel.app";

export const metadata: Metadata = {
  title: {
    absolute: "PADHLE MITTAR Merchant Navy prep: IMU-CET, sponsorship, interviews and official desks",
  },
  description:
    "PADHLE MITTAR's Merchant Navy desk covers IMU-CET practice, sponsorship forms, interview prep, PET-rated mock answers, college routes, medical and fee doubts. Official sources only.",
  alternates: { canonical: "/merchant-navy" },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  name: "PADHLE MITTAR Merchant Navy prep",
  url: `${siteUrl}/merchant-navy`,
  mainEntity: [
    {
      "@type": "Question",
      name: "Does PADHLE MITTAR prepare me for Merchant Navy sponsorship interviews?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Yes. PADHLE MITTAR's Merchant Navy lane includes technical and non-technical interview prep, company-specific mock interviews, PET-rated answers and official company links.",
      },
    },
    {
      "@type": "Question",
      name: "Does the Merchant Navy lane cover IMU-CET?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Yes. The exam desk keeps the IMU-CET written pattern while the Merchant Navy lane handles sponsorship, medical, fees and interview preparation.",
      },
    },
  ],
};

const lanes = [
  { title: "IMU-CET paper", body: "Subject practice and exam-pattern revision for the written entrance.", icon: BookOpen, tone: "lime" as const },
  { title: "Eligibility", body: "Check stream, marks, age and medical readiness before choosing a route.", icon: BadgeCheck, tone: "sky" as const },
  { title: "Interview prep", body: "Technical and non-technical question banks with answer frames and drafts.", icon: Brain, tone: "tangerine" as const },
  { title: "Mock interview", body: "Answer sponsor questions and get a structured rating from PET.", icon: Mic, tone: "butter" as const },
  { title: "Written drills", body: "Physics, chemistry, maths, English, aptitude and maritime awareness.", icon: ClipboardCheck, tone: "lime" as const },
  { title: "Company desks", body: "Official links, selection steps and interview focus for each sponsor.", icon: Building2, tone: "berry" as const },
  { title: "College routes", body: "Batch-wise institute lists with official links and application notes.", icon: BookOpen, tone: "sky" as const },
  { title: "August forms", body: "A checklist for authority, company and college forms with fee tracking.", icon: CalendarDays, tone: "mint" as const },
  { title: "Doubts", body: "Medical, fees, bonds, documents and life at sea without agent noise.", icon: HelpCircle, tone: "berry" as const },
];

export default function MerchantNavyPublicPage() {
  return (
    <div className="min-h-dvh">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <SiteHeader />
      <main id="main" className="container-bhai py-12 sm:py-16">
        <section className="relative overflow-hidden rounded-[2rem] border-2 border-ink bg-sky p-6 text-ink shadow-[9px_9px_0_0_#0B0B0C] sm:p-10">
          <div className="pointer-events-none absolute -right-20 -top-24 h-80 w-80 rounded-full bg-lime/50 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-28 right-1/4 h-72 w-72 rounded-full bg-tangerine/35 blur-3xl" />
          <div className="relative grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
            <div>
              <p className="mono-label flex items-center gap-2 text-ink/55">
                <Ship className="h-4 w-4" /> Merchant Navy prep lane
              </p>
              <h1 className="display mt-4 max-w-3xl text-5xl leading-[0.95] sm:text-7xl">
                IMU-CET is the paper. <span className="serif italic">The career is the real test.</span>
              </h1>
              <p className="mt-5 max-w-2xl text-sm leading-relaxed text-ink/70 sm:text-base">
                Prepare the written entrance, sponsorship forms, company interviews, medical checks and college choices in one lane. PET stays with you as the mentor throughout.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <ButtonLink href="/app/merchant-navy" size="lg">
                  Open control room <ArrowRight className="h-4 w-4" />
                </ButtonLink>
                <ButtonLink href="/exams/imucet" variant="outline" size="lg" className="border-ink/40 text-ink hover:border-ink hover:text-ink">
                  IMU-CET exam desk
                </ButtonLink>
              </div>
            </div>
            <div className="relative mx-auto w-full max-w-sm rounded-[1.5rem] border-2 border-ink bg-paper p-5 shadow-[7px_7px_0_0_#0B0B0C]">
              <p className="mono-label text-ink/45">Today&apos;s target</p>
              <h2 className="display mt-2 text-3xl">One answer. One drill. One official check.</h2>
              <div className="mt-5 space-y-3">
                {[
                  "Pick your August or February batch",
                  "Answer one sponsorship interview question",
                  "Open one official company notice",
                ].map((item, index) => (
                  <div key={item} className="flex items-center gap-3 rounded-xl border border-ink/20 bg-paper/60 p-3">
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-ink text-[10px] font-bold text-paper">
                      0{index + 1}
                    </span>
                    <span className="text-xs font-semibold leading-snug">{item}</span>
                  </div>
                ))}
              </div>
              <p className="mt-5 text-[11px] leading-relaxed text-ink/50">
                No fake form status. If a notice is not visible, the desk says &ldquo;Check official&rdquo;.
              </p>
            </div>
          </div>
        </section>

        <VividStatGrid className="mt-8">
          <VividStat tone="lime" icon={Building2} value={`${merchantNavyCompanies.length}`} label="Official desks" hint="Company + authority" />
          <VividStat tone="sky" icon={Brain} value={`${merchantNavyPrepQuestions.length}`} label="Prep questions" hint="Tech + non-tech" />
          <VividStat tone="tangerine" icon={ClipboardCheck} value={`${merchantNavyWrittenQuestions.length}`} label="Written drills" hint="All topics" />
          <VividStat tone="butter" icon={Anchor} value={`${merchantNavyColleges.length}`} label="College routes" hint="Batch wise" />
          <VividStat tone="berry" icon={CalendarDays} value={`${merchantNavyAugustForms.length}`} label="August forms" hint="Checklist + fees" />
          <VividStat tone="mint" icon={HelpCircle} value={`${merchantNavyDoubts.length}`} label="Doubts covered" hint="Ask PET" />
        </VividStatGrid>

        <section className="mt-14">
          <p className="mono-label text-lime">What the lane covers</p>
          <h2 className="display mt-2 text-4xl sm:text-5xl">The whole route. Not just the paper.</h2>
          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {lanes.map((lane) => (
              <VividPanel key={lane.title} tone={lane.tone}>
                <span className="grid h-10 w-10 place-items-center rounded-xl border-2 border-ink bg-paper/50">
                  <lane.icon className="h-5 w-5" strokeWidth={2.4} />
                </span>
                <h3 className="display mt-5 text-2xl">{lane.title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-ink/70">{lane.body}</p>
              </VividPanel>
            ))}
          </div>
        </section>

        <section className="mt-14 grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <div>
            <p className="mono-label text-lime">Official desks</p>
            <h2 className="display mt-2 text-3xl">Start from the source.</h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-paper/50">
              Intake, fee and eligibility change every cycle. These cards open the real company or institute page. The app desk adds filters and interview practice.
            </p>
            <div className="mt-5 grid gap-2 sm:grid-cols-2">
              {merchantNavyCompanies.map((company) =>
                company.url ? (
                  <a
                    key={company.id}
                    href={company.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center justify-between gap-3 rounded-xl border border-line bg-ink-2 p-3 transition hover:border-lime/50"
                  >
                    <span className="min-w-0">
                      <span className="block truncate text-xs font-semibold text-paper/75">{company.shortName}</span>
                      <span className="mt-0.5 block truncate text-[10px] text-paper/30">{company.category}</span>
                    </span>
                    <ExternalLink className="h-3.5 w-3.5 shrink-0 text-paper/25 transition group-hover:text-lime" />
                  </a>
                ) : null,
              )}
            </div>
          </div>
          <div className="space-y-4">
            <VividPanel tone="lime">
              <p className="mono-label text-ink/50">PET mentor</p>
              <h3 className="display mt-2 text-3xl">Ask the annoying questions.</h3>
              <p className="mt-2 text-xs leading-relaxed text-ink/70">
                Will I be homesick? Is colour vision a problem? Which company fits me? Ask PET in Hinglish and get a next step, not a lecture.
              </p>
              <Sparkles className="mt-5 h-6 w-6" />
            </VividPanel>
            <div className="ink-card p-5">
              <p className="mono-label text-lime">Inside the app</p>
              <ul className="mt-3 space-y-2 text-xs leading-relaxed text-paper/55">
                <li>Batch and year target saved on your device</li>
                <li>Company-specific interview links</li>
                <li>PET-rated answers with better versions</li>
                <li>Batch-wise college comparison</li>
                <li>Written drill answer key and explanations</li>
              </ul>
              <ButtonLink href="/app/merchant-navy" size="md" className="mt-5">
                Open the lane <ArrowRight className="h-4 w-4" />
              </ButtonLink>
            </div>
          </div>
        </section>

        <section className="mt-14 rounded-[2rem] border border-line bg-ink-2 p-6 sm:p-8">
          <p className="mono-label text-lime">Important</p>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-paper/55">
            PADHLE MITTAR is independent and not affiliated with IMU, any shipping company or maritime institute. Exam names and official links are for preparation only. Confirm every date, fee, medical rule and form status on the official source.
          </p>
          <p className="mt-3 text-[11px] leading-relaxed text-paper/30">{examDisclaimer}</p>
          <Link href="/sponsors" className="mt-5 inline-flex text-xs font-semibold text-lime hover:underline">
            See the older public sponsor list <ArrowRight className="ml-1 inline h-3 w-3" />
          </Link>
        </section>
      </main>
    </div>
  );
}
