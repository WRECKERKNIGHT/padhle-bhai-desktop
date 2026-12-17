import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check, Compass, HeartHandshake, ShieldCheck } from "lucide-react";
import { PublicShell } from "@/components/public/public-shell";
import { ButtonLink } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "About",
  description:
    "PADHLE MITTAR is a separate, independent exam-prep desk for JEE, NEET, CBSE, CUET and Merchant Navy students. Learn what it does, what it refuses to do, and who built it.",
  alternates: { canonical: "/about" },
  openGraph: {
    title: "About PADHLE MITTAR",
    description:
      "An independent exam-prep desk built around one idea: a student should always know the next useful thing to do.",
    url: "/about",
  },
  robots: { index: true, follow: true },
};

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://padhle-bhai-three.vercel.app";

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "AboutPage",
      "@id": `${siteUrl}/about#page`,
      url: `${siteUrl}/about`,
      name: "About PADHLE MITTAR",
      description:
        "Why PADHLE MITTAR exists, how the desk works for JEE, NEET, CBSE, CUET and Merchant Navy students, and the rules it follows.",
      isPartOf: { "@type": "WebSite", name: "PADHLE MITTAR", url: siteUrl },
      about: { "@id": `${siteUrl}/#organization` },
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
        { "@type": "ListItem", position: 2, name: "About", item: `${siteUrl}/about` },
      ],
    },
  ],
};

const principles = [
  {
    icon: Compass,
    title: "One next step, not a wall of advice",
    body: "The desk opens with three small missions: one mistake to fix, one timed drill, one recall card. You can see what is due without opening five tabs.",
  },
  {
    icon: HeartHandshake,
    title: "No public shame",
    body: "Streaks and a pet coach are there to keep you honest, not to rank you in front of strangers. There is no public leaderboard and no behavioural advertising.",
  },
  {
    icon: ShieldCheck,
    title: "Independent by design",
    body: "We are not NTA, CBSE, NBE or any coaching chain. Exam names describe what you are preparing for. Dates and patterns on the site are indicative; the official body is the final source.",
  },
];

export default function AboutPage() {
  return (
    <PublicShell eyebrow="About">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <section className="container-bhai py-16 sm:py-24">
        <p className="mono-label text-lime">The short version</p>
        <h1 className="display mt-4 max-w-4xl text-4xl leading-[0.98] tracking-tight sm:text-6xl">
          Built for the student who has a syllabus and no next step.
        </h1>
        <p className="mt-6 max-w-2xl text-base leading-relaxed text-paper/55">
          PADHLE MITTAR is a free, independent exam-prep desk for JEE Main, JEE Advanced, NEET UG,
          CBSE Classes 10 to 12, CUET UG, BITSAT, NDA, Merchant Navy (IMU-CET), Olympiads and state
          CETs. It keeps the daily loop small: fix one mistake, do one drill, recall one thing. Then
          it remembers what you got wrong and brings it back. It is separate from Padhle.in; this
          site describes only PADHLE MITTAR.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <ButtonLink href="/start" size="md">
            Start free <ArrowRight className="h-4 w-4" />
          </ButtonLink>
          <ButtonLink href="/desk" variant="outline" size="md">
            See the desk
          </ButtonLink>
        </div>
      </section>

      <section className="border-y border-line">
        <div className="container-bhai grid gap-10 py-14 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <div>
            <p className="mono-label text-paper/30">What this is</p>
            <h2 className="display mt-3 text-3xl sm:text-4xl">A desk, not a coaching centre.</h2>
          </div>
          <div className="space-y-5 text-sm leading-relaxed text-paper/55 sm:text-base">
            <p>
              There is no live class to attend and no batch to keep up with. The product is the
              desk: a planner, a question bank, a mistake bank, revision cards and a small amount
              of pressure.
            </p>
            <p>
              Questions are original or exam-pattern style. We do not host leaked papers, and we do
              not sell a shortcut. When a chapter is selected, practice stays inside that chapter
              instead of quietly pulling random questions from the whole subject.
            </p>
            <p>
              Started by students who were tired of being told to work harder without being told
              what to do next, it is still deliberately small. The core loop is free.
            </p>
          </div>
        </div>
      </section>

      <section className="container-bhai py-14 sm:py-20">
        <p className="mono-label text-paper/30">What it refuses to do</p>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {principles.map((item) => (
            <article key={item.title} className="ink-card p-6">
              <item.icon className="h-5 w-5 text-lime" aria-hidden="true" />
              <h3 className="display mt-4 text-xl">{item.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-paper/50">{item.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="border-t border-line">
        <div className="container-bhai grid gap-10 py-14 sm:py-20 lg:grid-cols-2">
          <div>
            <p className="mono-label text-paper/30">How the day works</p>
            <h2 className="display mt-3 text-3xl sm:text-4xl">Three missions. Then stop.</h2>
            <p className="mt-4 max-w-lg text-sm leading-relaxed text-paper/50">
              The loop is intentionally short enough to finish on a bad day. A long plan that gets
              abandoned is worse than a small plan that survives.
            </p>
          </div>
          <ul className="space-y-3">
            {[
              "Fix the mistake that cost you the most last time.",
              "Run one short drill in the weakest subject.",
              "Recall one formula sheet or definition without notes.",
              "Carry the rest to tomorrow. The plan adjusts when a day is missed.",
            ].map((step) => (
              <li key={step} className="flex items-start gap-3 rounded-2xl border border-line p-4 text-sm text-paper/60">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-lime" aria-hidden="true" />
                {step}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="container-bhai pb-16 pt-4 text-sm leading-relaxed text-paper/45">
        <p>
          Questions, corrections or a school partnership:{" "}
          <a href="mailto:hello@padhlebhai.app" className="text-lime hover:underline">
            hello@padhlebhai.app
          </a>
          . For privacy and data requests, see{" "}
          <Link href="/privacy" className="text-lime hover:underline">Privacy</Link>.
        </p>
      </section>
    </PublicShell>
  );
}
