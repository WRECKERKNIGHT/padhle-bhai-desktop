import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BarChart3, BookOpenCheck, Brain, CalendarCheck, ListChecks, Sparkles } from "lucide-react";
import { PublicShell } from "@/components/public/public-shell";
import { ButtonLink } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "The Desk",
  description:
    "Inside the PADHLE MITTAR desk: three daily missions, a mistake bank, chapter-locked practice, a planner and an exam countdown for JEE, NEET, CBSE, CUET and Merchant Navy students.",
  alternates: { canonical: "/desk" },
  openGraph: {
    title: "The Desk | PADHLE MITTAR",
    description:
      "Three daily missions, a mistake bank that remembers, chapter-locked practice and a plan that adjusts when life happens.",
    url: "/desk",
  },
  robots: { index: true, follow: true },
};

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://padhle-bhai-three.vercel.app";

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebPage",
      "@id": `${siteUrl}/desk#page`,
      url: `${siteUrl}/desk`,
      name: "The Desk | PADHLE MITTAR",
      description:
        "A tour of the PADHLE MITTAR study desk: daily missions, mistake bank, practice, planner and countdown for JEE, NEET, CBSE, CUET and Merchant Navy students.",
      isPartOf: { "@type": "WebSite", name: "PADHLE MITTAR", url: siteUrl },
    },
    {
      "@type": "SoftwareApplication",
      name: "PADHLE MITTAR",
      applicationCategory: "EducationalApplication",
      operatingSystem: "Web",
      url: siteUrl,
      description:
        "Exam-prep desk for JEE, NEET, CBSE, CUET and Merchant Navy with daily missions, a mistake bank, practice and a planner.",
      offers: { "@type": "Offer", price: "0", priceCurrency: "INR" },
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
        { "@type": "ListItem", position: 2, name: "The Desk", item: `${siteUrl}/desk` },
      ],
    },
  ],
};

const features = [
  {
    icon: ListChecks,
    title: "Today's three",
    body: "One mistake to fix, one short drill and one recall card. The day has a finish line.",
  },
  {
    icon: Brain,
    title: "Mistake Bank",
    body: "Every wrong answer comes back until you fix it twice. The bank remembers what you would rather forget.",
  },
  {
    icon: BookOpenCheck,
    title: "Chapter-locked practice",
    body: "Pick Matrices and you get Matrices. No silent fallback to a mixed subject pool.",
  },
  {
    icon: CalendarCheck,
    title: "Planner and countdown",
    body: "A weekly plan that shifts when a day is missed, with the exam date in view.",
  },
  {
    icon: BarChart3,
    title: "Honest analytics",
    body: "Accuracy, time and weak topics from your own attempts. No public rank and no shame board.",
  },
  {
    icon: Sparkles,
    title: "A pet that notices",
    body: "Consistency is easier to keep when something reacts to it. The pet is a nudge, not a judge.",
  },
];

export default function DeskPage() {
  return (
    <PublicShell eyebrow="The Desk">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <section className="container-bhai py-16 sm:py-24">
        <p className="mono-label text-lime">Inside the product</p>
        <h1 className="display mt-4 max-w-4xl text-4xl leading-[0.98] tracking-tight sm:text-6xl">
          A desk that tells you what to do next.
        </h1>
        <p className="mt-6 max-w-2xl text-base leading-relaxed text-paper/55">
          The desk is the signed-in home of PADHLE MITTAR. It is built for one job: turn a large
          syllabus into a short, specific session you can actually finish today.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <ButtonLink href="/start" size="md">
            Open the desk <ArrowRight className="h-4 w-4" />
          </ButtonLink>
          <ButtonLink href="/login" variant="outline" size="md">
            Sign in
          </ButtonLink>
        </div>
      </section>

      <section className="border-y border-line">
        <div className="container-bhai py-14 sm:py-20">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => (
              <article key={feature.title} className="ink-card p-6">
                <feature.icon className="h-5 w-5 text-lime" aria-hidden="true" />
                <h2 className="display mt-4 text-xl">{feature.title}</h2>
                <p className="mt-3 text-sm leading-relaxed text-paper/50">{feature.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="container-bhai py-14 sm:py-20">
        <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
          <div>
            <p className="mono-label text-paper/30">A normal session</p>
            <h2 className="display mt-3 text-3xl sm:text-4xl">Small enough to repeat.</h2>
            <ol className="mt-6 space-y-4">
              {[
                "Open the desk. See the three missions and the exam countdown.",
                "Fix the mistake from yesterday. Read the explanation only after a real attempt.",
                "Run a timed drill in one chapter. Practice stays inside that chapter.",
                "Finish with one recall card. Close the tab.",
              ].map((step, index) => (
                <li key={step} className="flex gap-4 text-sm leading-relaxed text-paper/55">
                  <span className="mono-label mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-lime/30 text-[10px] text-lime">
                    {index + 1}
                  </span>
                  {step}
                </li>
              ))}
            </ol>
          </div>
          <div className="ink-card p-6 sm:p-8">
            <p className="mono-label text-paper/30">What you get</p>
            <ul className="mt-4 space-y-3 text-sm text-paper/55">
              <li className="flex justify-between gap-4 border-b border-line pb-3"><span>JEE, NEET, CBSE, CUET, Merchant Navy desks</span><span className="text-lime">Free</span></li>
              <li className="flex justify-between gap-4 border-b border-line pb-3"><span>Daily missions and mistake bank</span><span className="text-lime">Free</span></li>
              <li className="flex justify-between gap-4 border-b border-line pb-3"><span>Chapter-locked practice</span><span className="text-lime">Free</span></li>
              <li className="flex justify-between gap-4"><span>No ads inside practice</span><span className="text-lime">Always</span></li>
            </ul>
            <p className="mt-6 text-xs leading-relaxed text-paper/35">
              Exam dates and patterns shown in the desk are indicative. Always verify with the
              official conducting body. Read the{" "}
              <Link href="/disclaimer" className="text-lime hover:underline">disclaimer</Link>.
            </p>
          </div>
        </div>
      </section>

      <section className="container-bhai pb-16">
        <div className="rounded-3xl border border-lime/20 bg-lime/5 p-6 sm:p-8">
          <h2 className="display text-2xl">Ready to start?</h2>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-paper/50">
            Pick your exam, set a target, and let the desk choose the first three things. No card
            required.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <ButtonLink href="/start" size="md">
              Start free <ArrowRight className="h-4 w-4" />
            </ButtonLink>
            <ButtonLink href="/about" variant="ghost" size="md">
              Why this exists
            </ButtonLink>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
