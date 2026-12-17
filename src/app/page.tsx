import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Check, Download, Flame } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { Burst, Spark, Squiggle } from "@/components/brand/stickers";
import { Hero } from "@/components/landing/hero";
import { Marquee } from "@/components/landing/marquee";
import { MemeWall } from "@/components/landing/meme-wall";
import { PetPicker } from "@/components/pet/pet-picker";
import { Faq } from "@/components/landing/faq";
import { ButtonLink } from "@/components/ui/button";
import { CurrentYear, DaysLeft } from "@/components/countdown";
import { exams, examDisclaimer, features, pains, principles, steps } from "@/lib/content";

function SectionHead({
  kicker,
  title,
  body,
  className,
}: {
  kicker: string;
  title: React.ReactNode;
  body?: string;
  className?: string;
}) {
  return (
    <div className={className}>
      <p className="mono-label text-lime">{kicker}</p>
      <h2 className="display mt-3 max-w-2xl text-4xl text-balance sm:text-5xl">{title}</h2>
      {body ? <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-paper-2">{body}</p> : null}
    </div>
  );
}

export const metadata: Metadata = {
  title: {
    absolute: "PADHLE MITTAR — Free Exam Prep Desk for JEE, NEET, CUET & Merchant Navy",
  },
  alternates: { canonical: "/" },
  openGraph: {
    title: "PADHLE MITTAR — Free Exam Prep Desk for JEE, NEET, CUET & Merchant Navy",
    url: "/",
  },
};

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://padhle-bhai-three.vercel.app";

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": ["Organization", "EducationalOrganization"],
      "@id": `${siteUrl}/#organization`,
      name: "PADHLE MITTAR",
      alternateName: ["Padhle Mittar", "PADHLE MITTAR exam prep"],
      url: siteUrl,
      email: "hello@padhlebhai.app",
      description:
        "PADHLE MITTAR is an independent exam-prep desk for JEE, NEET, CBSE, CUET and Merchant Navy students. Three daily missions, a mistake bank and a pet coach.",
    },
    {
      "@type": "WebSite",
      "@id": `${siteUrl}/#website`,
      name: "PADHLE MITTAR",
      url: siteUrl,
      inLanguage: "en-IN",
      publisher: { "@id": `${siteUrl}/#organization` },
    },
    {
      "@type": "FAQPage",
      mainEntity: [
        {
          "@type": "Question",
          name: "What is PADHLE MITTAR?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "PADHLE MITTAR is a free exam-prep desk for JEE, NEET, CBSE, CUET and Merchant Navy students. It gives you three daily missions, a mistake bank that brings wrong answers back, chapter-locked practice and a study pet that remembers your consistency.",
          },
        },
        {
          "@type": "Question",
          name: "Is PADHLE MITTAR the same as Padhle.in?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "No. PADHLE MITTAR is a separate, independent exam-prep desk. This site describes only PADHLE MITTAR; do not mix its product, founders, courses or contact details with Padhle.in.",
          },
        },
        {
          "@type": "Question",
          name: "Is PADHLE MITTAR free?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Yes. The core loop — Today's 3, the Mistake Bank, drills and notes — is free. Partner links are clearly labelled and never appear inside a practice question.",
          },
        },
        {
          "@type": "Question",
          name: "Is PADHLE MITTAR affiliated with JEE, NEET or CBSE?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "No. It is an independent study tool. Exam names describe what you are preparing for. Always verify dates and eligibility with the official conducting body.",
          },
        },
      ],
    },
  ],
};

export default function Home() {
  return (
    <div className="flex min-h-full flex-col">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <header className="sticky top-0 z-50 border-b border-line/70 bg-ink/85 backdrop-blur-md">
        <div className="container-bhai flex h-16 items-center justify-between gap-4">
          <Link href="/" aria-label="PADHLE MITTAR home">
            <Logo />
          </Link>
          <nav className="hidden items-center gap-7 text-sm text-paper/60 md:flex">
            <a href="#desk" className="transition hover:text-paper">
              The Desk
            </a>
            <a href="#pet" className="transition hover:text-paper">
              The pet
            </a>
            <Link href="/exams" prefetch={false} className="transition hover:text-paper">
              Exams
            </Link>
            <Link href="/merchant-navy" className="transition hover:text-paper">
              Merchant Navy
            </Link>
            <Link href="/resources" className="transition hover:text-paper">
              Resources
            </Link>
            <Link href="/install" className="transition hover:text-paper">
              Install
            </Link>
            <Link href="/intro" className="transition hover:text-paper">
              Intro
            </Link>
            <a href="#faq" className="transition hover:text-paper">
              FAQ
            </a>
          </nav>
          <div className="flex items-center gap-2">
            <ButtonLink href="/install" variant="ghost" size="sm" className="hidden sm:inline-flex">
              <Download className="h-3.5 w-3.5" />
              All installs
            </ButtonLink>
            <Link
              href="/login"
              className="hidden h-9 items-center rounded-full px-4 text-sm text-paper/60 transition hover:text-paper sm:inline-flex"
            >
              Log in
            </Link>
            <ButtonLink href="/start" prefetch={false} size="sm">
              Start free
              <ArrowRight className="h-3.5 w-3.5" />
            </ButtonLink>
          </div>
        </div>
      </header>

      <main id="main" className="flex-1">
        <Hero />
        <Marquee />

        <MemeWall />

        <section id="desk" className="container-bhai py-20 sm:py-28">
          <div className="flex flex-col gap-8 sm:flex-row sm:items-end sm:justify-between">
            <SectionHead
              kicker="The Desk"
              title={
                <>
                  Three things. <span className="serif italic text-paper/55">Not thirty.</span>
                </>
              }
              body="Every prep app gives you a library. You don't need a library at 11 pm. You need to know what to do for the next 25 minutes."
            />
            <div className="hidden shrink-0 items-center gap-2 text-paper/40 sm:flex">
              <Squiggle className="w-28" />
              <span className="mono-label">scroll</span>
            </div>
          </div>

          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature, index) => (
              <article
                key={feature.kicker}
                className="group ink-card relative overflow-hidden p-6 transition-colors hover:border-lime/40"
              >
                <span
                  className={
                    index % 3 === 0
                      ? "absolute inset-x-0 top-0 h-1 bg-lime"
                      : index % 3 === 1
                        ? "absolute inset-x-0 top-0 h-1 bg-tangerine"
                        : "absolute inset-x-0 top-0 h-1 bg-butter"
                  }
                />
                <span className="absolute right-5 top-4 font-mono text-3xl font-bold text-paper/10">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="mono-label text-paper/30">{feature.kicker}</span>
                <h3 className="display mt-8 text-2xl">{feature.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-paper/55">{feature.body}</p>
                <span className="absolute -right-8 -top-8 h-20 w-20 rounded-full bg-lime/0 blur-2xl transition group-hover:bg-lime/20" />
              </article>
            ))}
          </div>
        </section>

        <section className="bg-paper py-20 text-ink sm:py-28">
          <div className="container-bhai">
            <div className="flex flex-col gap-8 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="mono-label text-ink/45">The honest part</p>
                <h2 className="display mt-3 max-w-2xl text-4xl text-balance sm:text-5xl">
                  You don't have a discipline problem.
                  <span className="serif italic text-ink/50"> You have a next-step problem.</span>
                </h2>
              </div>
              <span className="hidden rotate-3 rounded-full border-2 border-ink px-4 py-2 text-xs font-bold uppercase tracking-widest sm:block">
                no lecture
              </span>
            </div>

            <div className="mt-12 grid gap-8 md:grid-cols-3">
              {pains.map((pain, index) => (
                <div key={pain.title} className="border-t-2 border-ink/20 pt-5">
                  <span className="display text-3xl text-ink/20">0{index + 1}</span>
                  <h3 className="mt-3 text-lg font-semibold">{pain.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink/60">{pain.body}</p>
                </div>
              ))}
            </div>

            <div className="mt-14 flex flex-col items-start justify-between gap-5 rounded-[1.75rem] bg-ink p-6 text-paper sm:flex-row sm:items-center sm:p-8">
              <p className="max-w-xl text-sm leading-relaxed sm:text-base">
                <span className="text-lime">PADHLE MITTAR</span> replaces the vague guilt with one tiny,
                specific instruction. Do that, and tomorrow's instruction gets easier.
              </p>
              <ButtonLink href="/app/practice" prefetch={false} size="md" className="shrink-0">
                Try a 60-sec drill
                <ArrowRight className="h-4 w-4" />
              </ButtonLink>
            </div>
          </div>
        </section>

        <section id="pet" className="container-bhai py-20 sm:py-28">
          <PetPicker />
        </section>

        <section className="border-y border-line bg-ink-2/40 py-20 sm:py-24">
          <div className="container-bhai">
            <SectionHead
              kicker="How it works"
              title={
                <>
                  Start in <span className="serif italic text-lime">ten minutes.</span>
                </>
              }
            />
            <div className="mt-12 grid gap-6 md:grid-cols-3">
              {steps.map((step, index) => (
                <div key={step.step} className="relative flex gap-4">
                  <div className="flex flex-col items-center">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-lime font-mono text-xs font-bold text-ink">
                      {step.step}
                    </span>
                    {index < steps.length - 1 ? (
                      <span className="mt-2 hidden h-full w-px flex-1 border-l border-dashed border-line md:block" />
                    ) : null}
                  </div>
                  <div className="pb-2">
                    <h3 className="text-lg font-semibold">{step.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-paper/55">{step.body}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="container-bhai py-20 sm:py-28">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <SectionHead
              kicker="Exams"
              title={
                <>
                  One desk. <span className="serif italic text-paper/55">Every paper.</span>
                </>
              }
              body="Pick your exam and the desk changes. Syllabus, weighting and countdown — plus a full Merchant Navy sponsorship lane — all in the same place."
            />
            <Link
              href="/exams"
              prefetch={false}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-lime transition hover:gap-2.5"
            >
              All exams <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {exams.map((exam) => (
              <Link
                key={exam.slug}
                href={`/exams/${exam.slug}`}
                prefetch={false}
                className="group ink-card flex flex-col p-6 transition hover:border-lime/50 hover:bg-ink-3/40"
              >
                <div className="flex items-start justify-between">
                  <span className="mono-label text-paper/35">{exam.short}</span>
                  <ArrowUpRight className="h-4 w-4 text-paper/30 transition group-hover:text-lime" />
                </div>
                <h3 className="display mt-10 text-2xl">{exam.name}</h3>
                <p className="mt-2 text-sm leading-relaxed text-paper/50">{exam.blurb}</p>
                <div className="mt-auto flex items-center justify-between border-t border-line pt-4 text-xs">
                  <span className="text-paper/40">{exam.subjects.slice(0, 3).join(" · ")}</span>
                  <DaysLeft date={exam.date} className="font-medium text-lime" />
                </div>
              </Link>
            ))}
          </div>
        </section>

        <section className="container-bhai pb-20 sm:pb-28">
          <div className="relative overflow-hidden rounded-[2rem] border border-line bg-ink-2/70 p-7 sm:p-12">
            <div className="pointer-events-none absolute inset-0 dot-grid opacity-40" />
            <div className="relative grid items-center gap-10 lg:grid-cols-[1.2fr_0.8fr]">
              <div>
                <p className="mono-label text-lime">The rules</p>
                <h2 className="display mt-3 text-4xl sm:text-5xl">
                  Addictive, <span className="serif italic text-paper/55">not manipulative.</span>
                </h2>
                <ul className="mt-7 space-y-3">
                  {principles.map((principle) => (
                    <li key={principle} className="flex items-start gap-3 text-sm text-paper/70">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-lime" strokeWidth={3} />
                      {principle}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="relative mx-auto hidden w-full max-w-[260px] lg:block">
                <Burst className="h-60 w-60" rotate={-8}>
                  <span className="display block text-3xl leading-none">NO</span>
                  <span className="mt-1 block text-xs font-bold uppercase tracking-widest">streak guilt</span>
                </Burst>
                <Flame className="absolute -right-2 top-4 h-7 w-7 rotate-12 text-ink/30" />
                <Spark className="absolute -left-4 bottom-6 h-6 w-6 text-lime" />
              </div>
            </div>
          </div>
        </section>

        <section id="faq" className="container-bhai pb-20 sm:pb-28">
          <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
            <SectionHead
              kicker="FAQ"
              title={
                <>
                  The questions <span className="serif italic text-paper/55">you'll ask.</span>
                </>
              }
              body="No dark patterns, no hidden subscription. If something is unclear, email us and a human will answer."
            />
            <Faq />
          </div>
        </section>

        <section className="container-bhai pb-24">
          <div className="relative overflow-hidden rounded-[2rem] bg-lime px-6 py-14 text-ink sm:px-12 sm:py-16">
            <div className="pointer-events-none absolute inset-0 dot-grid opacity-20" />
            <div className="relative flex flex-col items-start justify-between gap-8 sm:flex-row sm:items-center">
              <div>
                <p className="mono-label text-ink/55">Aaj se</p>
                <h2 className="display mt-3 text-5xl leading-[0.95] sm:text-6xl">
                  Kal bhi aana.
                  <br />
                  <span className="serif italic text-ink/60">Warna bhai rota hai.</span>
                </h2>
                <p className="mt-5 max-w-md text-sm text-ink/65">
                  Start with three questions. No card, no OTP, no 47-step onboarding.
                </p>
              </div>
              <div className="flex shrink-0 flex-col gap-3">
                <ButtonLink href="/start" prefetch={false} variant="paper" size="lg" className="bg-ink text-paper hover:bg-ink-3">
                  Start free
                  <ArrowRight className="h-4 w-4" />
                </ButtonLink>
                <Link
                  href="/app/practice"
                  prefetch={false}
                  className="inline-flex h-11 items-center justify-center rounded-full border border-ink/30 px-6 text-sm font-semibold transition hover:bg-ink/5"
                >
                  Try a question first
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-line">
        <div className="container-bhai py-12">
          <div className="flex flex-col justify-between gap-10 sm:flex-row">
            <div className="max-w-xs">
              <Logo />
              <p className="mt-4 text-sm leading-relaxed text-paper/45">
                An independent exam-prep desk. Built for students who are tired of being told to work
                harder without being told what to do next.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-10 text-sm sm:grid-cols-3">
              <div>
                <p className="mono-label mb-3 text-paper/30">Product</p>
                <ul className="space-y-2 text-paper/55">
                  <li><Link href="/app" prefetch={false} className="hover:text-lime">Open the Desk</Link></li>
                  <li><Link href="/desk" className="hover:text-lime">Desk tour</Link></li>
                  <li><Link href="/app/practice" prefetch={false} className="hover:text-lime">Practice</Link></li>
                  <li><Link href="/app/mistakes" prefetch={false} className="hover:text-lime">Mistake Bank</Link></li>
                  <li><Link href="/exams" prefetch={false} className="hover:text-lime">Exams</Link></li>
                  <li><Link href="/merchant-navy" className="hover:text-lime">Merchant Navy</Link></li>
                  <li><Link href="/about" className="hover:text-lime">About</Link></li>
                  <li><Link href="/resources" className="hover:text-lime">Resources</Link></li>
                  <li><Link href="/install" className="hover:text-lime">Install app</Link></li>
                </ul>
              </div>
              <div>
                <p className="mono-label mb-3 text-paper/30">Legal</p>
                <ul className="space-y-2 text-paper/55">
                  <li><Link href="/privacy" className="hover:text-lime">Privacy</Link></li>
                  <li><Link href="/terms" className="hover:text-lime">Terms</Link></li>
                  <li><Link href="/disclaimer" className="hover:text-lime">Disclaimer</Link></li>
                  <li><a href="/llms.txt" className="hover:text-lime">llms.txt</a></li>
                </ul>
              </div>
              <div className="col-span-2 sm:col-span-1">
                <p className="mono-label mb-3 text-paper/30">Contact</p>
                <ul className="space-y-2 text-paper/55">
                  <li><a href="mailto:hello@padhlebhai.app" className="hover:text-lime">hello@padhlebhai.app</a></li>
                  <li><a href="mailto:schools@padhlebhai.app" className="hover:text-lime">schools@padhlebhai.app</a></li>
                </ul>
              </div>
            </div>
          </div>

          <div className="mt-10 flex flex-col gap-3 border-t border-line pt-6 text-[11px] leading-relaxed text-paper/30 sm:flex-row sm:items-center sm:justify-between">
            <p>© <CurrentYear /> PADHLE MITTAR. Made by people who also peaked in Class 11.</p>
            <p className="max-w-lg sm:text-right">{examDisclaimer}</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
