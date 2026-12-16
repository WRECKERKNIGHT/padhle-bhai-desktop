import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, CalendarDays, Check, ExternalLink, Ship } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { DaysLeft } from "@/components/countdown";
import { examBySlug, examDisclaimer, examPattern, exams } from "@/lib/content";
import { cn } from "@/lib/utils";

type Params = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return exams.map((exam) => ({ slug: exam.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const exam = examBySlug(slug);
  if (!exam) return { title: "Exam not found" };
  return {
    title: exam.name,
    description: `${exam.name} prep on PADHLE MITTAR: daily missions, a mistake bank, ${exam.subjects.join(", ")} drills and a countdown to ${new Date(exam.date).getFullYear()}.`,
    alternates: { canonical: `/exams/${exam.slug}` },
    openGraph: {
      title: `${exam.name} · PADHLE MITTAR`,
      description: exam.blurb,
      url: `/exams/${exam.slug}`,
    },
  };
}

const firstWeek = [
  { day: "Day 1", title: "Diagnostic", body: "Six mixed questions. We find the first gap, not all of them." },
  { day: "Day 2", title: "Fix one", body: "The mistake from Day 1 comes back with an explanation." },
  { day: "Day 3", title: "Speed", body: "A 60-second drill in your weakest subject." },
  { day: "Day 4", title: "Recall", body: "One formula sheet, written from memory." },
  { day: "Day 5", title: "Apply", body: "Ten questions from the same topic, timed." },
  { day: "Day 6", title: "Re-test", body: "The original mistake, again. No notes." },
  { day: "Day 7", title: "Review", body: "A five-line summary and next week's focus." },
];

export default async function ExamPage({ params }: Params) {
  const { slug } = await params;
  const exam = examBySlug(slug);
  if (!exam) notFound();

  const dateLabel = new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(exam.date));
  const others = exams.filter((item) => item.slug !== exam.slug);
  const pattern = examPattern(exam.slug);
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://padhle-bhai-three.vercel.app";
  const pageUrl = `${siteUrl}/exams/${exam.slug}`;
  const faqs = [
    {
      q: `When is ${exam.name} in 2027?`,
      a: `The indicative date on this page is ${dateLabel}. Official dates can shift; confirm with the conducting body before you plan travel or leave.`,
    },
    {
      q: `Which subjects does ${exam.name} test?`,
      a: `${exam.subjects.join(", ")}. The desk weights daily missions using the public syllabus, not a random rotation.`,
    },
    {
      q: "Is this official?",
      a: `No. PADHLE MITTAR is independent and not affiliated with ${exam.name} or its conducting body. Exam names describe what you're preparing for.`,
    },
  ];
  const sectionTotal = Math.max(
    1,
    pattern.sections.reduce((sum, section) => sum + section.questions, 0),
  );
  const sectionSegments = pattern.sections.reduce<
    Array<{ name: string; questions: number; detail: string; index: number; x: number; width: number }>
  >((segments, section, index) => {
    const previous = segments[segments.length - 1];
    const width = Math.max(8, Math.round((section.questions / sectionTotal) * 228));
    return [...segments, { ...section, index, x: previous ? previous.x + previous.width : 4, width }];
  }, []);
  const confidenceLabel =
    pattern.confidence === "official"
      ? "Official pattern"
      : pattern.confidence === "official-partial"
        ? "Official + calibrated sizing"
        : "Calibrated practice pattern";

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${pageUrl}#webpage`,
        url: pageUrl,
        name: `${exam.name} preparation`,
        description: exam.blurb,
        about: { "@type": "Thing", name: exam.name },
        isPartOf: { "@type": "WebSite", name: "PADHLE MITTAR", url: siteUrl },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
          { "@type": "ListItem", position: 2, name: "Exams", item: `${siteUrl}/exams` },
          { "@type": "ListItem", position: 3, name: exam.name, item: pageUrl },
        ],
      },
      {
        "@type": "FAQPage",
        mainEntity: faqs.map((item) => ({
          "@type": "Question",
          name: item.q,
          acceptedAnswer: { "@type": "Answer", text: item.a },
        })),
      },
    ],
  };

  return (
    <div className="min-h-dvh">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <header className="border-b border-line">
        <div className="container-bhai flex h-16 items-center justify-between">
          <Link href="/" className="display text-lg tracking-tight">
            PADHLE <span className="text-lime">MITTAR</span>
          </Link>
          <ButtonLink href="/start" size="sm">
            Start free <ArrowRight className="h-3.5 w-3.5" />
          </ButtonLink>
        </div>
      </header>

      <main id="main" className="container-bhai py-10 sm:py-16">
        <Link href="/exams" className="inline-flex items-center gap-1.5 text-xs text-paper/40 hover:text-paper">
          <ArrowLeft className="h-3.5 w-3.5" /> All exams
        </Link>

        <div className="mt-6 grid gap-8 lg:grid-cols-[1.4fr_0.6fr]">
          <div>
            <div className="flex flex-wrap gap-1.5">
              {exam.subjects.map((subject) => (
                <span key={subject} className="rounded-full border border-line px-2.5 py-1 text-[10px] text-paper/50">
                  {subject}
                </span>
              ))}
            </div>
            <h1 className="display mt-4 text-5xl sm:text-6xl">{exam.name}</h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-paper/55">{exam.blurb}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <ButtonLink href="/start" size="md">
                Build my {exam.short} desk <ArrowRight className="h-4 w-4" />
              </ButtonLink>
              <ButtonLink href="/app/practice" variant="outline" size="md">
                Try a question
              </ButtonLink>
            </div>
          </div>

          <aside className="ink-card h-fit p-5">
            <p className="mono-label text-paper/35">Countdown</p>
            <DaysLeft
              date={exam.date}
              suffix=""
              className="display mt-2 block text-5xl text-lime"
            />
            <p className="mt-1 text-xs uppercase tracking-widest text-paper/35">days left</p>
            <div className="mt-5 space-y-3 border-t border-line pt-4 text-xs">
              <p className="flex items-center justify-between gap-3">
                <span className="flex items-center gap-1.5 text-paper/40">
                  <CalendarDays className="h-3.5 w-3.5" /> Date
                </span>
                <span className="text-right text-paper/70">{dateLabel}</span>
              </p>
              <p className="flex items-center justify-between gap-3">
                <span className="text-paper/40">Seats</span>
                <span className="text-right text-paper/70">{exam.seats}</span>
              </p>
            </div>
          </aside>
      </div>

      <section className="mt-14 ink-card p-5 sm:p-8" aria-labelledby="pattern-map-title">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl">
            <p className="mono-label text-lime">Pattern map</p>
            <h2 id="pattern-map-title" className="display mt-2 text-3xl sm:text-4xl">
              {pattern.headline}
            </h2>
          </div>
          <span className="rounded-full border border-lime/30 bg-lime/10 px-3 py-1 text-[10px] uppercase tracking-wider text-lime">
            {confidenceLabel}
          </span>
        </div>

        <svg
          viewBox="0 0 236 104"
          className="mt-6 w-full"
          role="img"
          aria-label={`${exam.name} section split preview`}
        >
          <rect x="4" y="18" width="228" height="54" rx="10" fill="#111b18" stroke="#2b3a34" />
          {sectionSegments.map((segment, index) => (
            <g key={segment.name}>
              <rect
                x={segment.x}
                y="22"
                width={Math.max(4, segment.width - 4)}
                height="46"
                rx="7"
                fill={index % 3 === 0 ? "#c7f94c" : index % 3 === 1 ? "#f7bd56" : "#8bd3ff"}
                opacity="0.85"
              />
              <text x={segment.x + 7} y="50" fontSize="9" fontWeight="700" fill="#07110c">
                {index + 1}
              </text>
            </g>
          ))}
          <text x="4" y="90" fontSize="9" fill="#6f7d76">
            Section split by question share · practice preview, not an official screenshot
          </text>
        </svg>

        <div className="mt-6 grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
          <div>
            <p className="mono-label text-paper/35">Section weight</p>
            <ul className="mt-4 space-y-4">
              {pattern.sections.map((section, index) => (
                <li key={section.name}>
                  <div className="flex items-center justify-between gap-3 text-xs">
                    <span className="text-paper/70">{section.name}</span>
                    <span className="text-paper/35">{section.questions}Q</span>
                  </div>
                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-paper/10">
                    <div
                      className={cn(
                        "h-full rounded-full",
                        index % 3 === 0 ? "bg-lime" : index % 3 === 1 ? "bg-tangerine" : "bg-paper/60",
                      )}
                      style={{ width: `${Math.max(8, Math.round((section.questions / sectionTotal) * 100))}%` }}
                    />
                  </div>
                  <p className="mt-1 text-[10px] text-paper/30">{section.detail}</p>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-[1.5rem] border border-line bg-ink p-5">
            <p className="mono-label text-paper/35">Difficulty mix</p>
            <p className="mt-2 text-xs leading-relaxed text-paper/45">{pattern.difficultyBasis}</p>
            <div className="mt-5 space-y-3">
              {[
                { label: "Easy", value: pattern.difficultyMix.easy, className: "bg-lime" },
                { label: "Medium", value: pattern.difficultyMix.medium, className: "bg-tangerine" },
                { label: "Hard", value: pattern.difficultyMix.hard, className: "bg-paper/60" },
              ].map((row) => (
                <div key={row.label}>
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-paper/55">{row.label}</span>
                    <span className="text-paper/35">{Math.round(row.value)}%</span>
                  </div>
                  <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-paper/10">
                    <div className={cn("h-full rounded-full", row.className)} style={{ width: `${row.value}%` }} />
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-5 flex flex-wrap gap-2 border-t border-line pt-4">
              {pattern.stats.map((item) => (
                <span key={item.label} className="rounded-full border border-line px-2.5 py-1 text-[10px] text-paper/40">
                  {item.label}: <span className="text-paper/70">{item.value}</span>
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-line p-4">
            <p className="mono-label text-paper/30">How to read this</p>
            <p className="mt-2 text-xs leading-relaxed text-paper/45">{pattern.formatNote}</p>
            <p className="mt-2 text-[11px] leading-relaxed text-paper/30">{pattern.marking.label}</p>
          </div>
          <div className="rounded-2xl border border-line p-4">
            <p className="mono-label text-paper/30">Where it leads</p>
            <div className="mt-3 space-y-3">
              {pattern.destinations.map((destination) => (
                <div key={destination.title}>
                  <p className="text-xs font-semibold text-paper/65">{destination.title}</p>
                  <p className="mt-1 text-[11px] leading-relaxed text-paper/40">{destination.items.join(" · ")}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          {pattern.sources.map((item) => (
            <a
              key={item.url}
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-[10px] text-paper/50 transition hover:border-lime hover:text-lime"
            >
              {item.label} <ExternalLink className="h-3 w-3" />
            </a>
          ))}
        </div>
      </section>

      {exam.slug === "imucet" ? (
        <section
          id="sponsors"
          className="mt-10 overflow-hidden rounded-[1.75rem] border border-lime/30 bg-lime/5 p-5 sm:p-7"
          aria-labelledby="merchant-navy-sponsors-title"
        >
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl">
              <p className="mono-label flex items-center gap-2 text-lime">
                <Ship className="h-3.5 w-3.5" /> Merchant Navy sponsorship desk
              </p>
              <h2 id="merchant-navy-sponsors-title" className="display mt-2 text-3xl sm:text-4xl">
                Sponsorships, not guesswork.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-paper/55">
                Official Anglo-Eastern, MSC, Synergy, Fleet Management, Great Eastern and SCI cadet pages plus the
                full Merchant Navy lane: interview practice, medical doubts, written drills and PET-rated answers.
              </p>
              <div className="mt-4 flex flex-wrap gap-2 text-[10px] uppercase tracking-wider text-paper/35">
                <span className="rounded-full border border-lime/25 px-3 py-1 text-lime">Official sources only</span>
                <span className="rounded-full border border-line px-3 py-1">Cadet tracks</span>
                <span className="rounded-full border border-line px-3 py-1">Apply links</span>
              </div>
            </div>
            <div className="flex shrink-0 flex-col gap-2 sm:flex-row lg:flex-col">
              <ButtonLink href="/app/merchant-navy/companies" size="md">
                Open Merchant Navy desk <ArrowRight className="h-4 w-4" />
              </ButtonLink>
              <ButtonLink href="/merchant-navy" variant="outline" size="md">
                Merchant Navy guide
              </ButtonLink>
              <ButtonLink href="/sponsors" variant="outline" size="md">
                Public sponsor list
              </ButtonLink>
            </div>
          </div>
        </section>
      ) : null}

      <section className="mt-16 grid gap-8 lg:grid-cols-2">
          <div>
            <p className="mono-label text-lime">What actually decides it</p>
            <h2 className="display mt-2 text-3xl">Three things. Not thirty.</h2>
            <ul className="mt-5 space-y-4">
              {[
                {
                  title: "Accuracy before speed",
                  body: `In ${exam.name}, a careless wrong answer costs more than a skipped hard one. The desk trains you to mark and move.`,
                },
                {
                  title: "Coverage with proof",
                  body: `You'll cover ${exam.subjects.join(", ")} — but each topic has to survive a blank-page recall, not a re-read.`,
                },
                {
                  title: "Recovery, not perfection",
                  body: "The mistake bank measures how fast a wrong answer becomes a right one. That number is your real progress.",
                },
              ].map((item) => (
                <li key={item.title} className="flex gap-3">
                  <Check className="mt-1 h-4 w-4 shrink-0 text-lime" strokeWidth={3} />
                  <span>
                    <span className="block text-sm font-semibold">{item.title}</span>
                    <span className="mt-1 block text-sm leading-relaxed text-paper/50">{item.body}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="ink-card p-5 sm:p-6">
            <p className="mono-label text-paper/35">Your first seven days</p>
            <ol className="mt-4 space-y-3">
              {firstWeek.map((day) => (
                <li key={day.day} className="flex gap-3 border-b border-line pb-3 last:border-0 last:pb-0">
                  <span className="w-12 shrink-0 font-mono text-[10px] uppercase tracking-wider text-lime/70">
                    {day.day}
                  </span>
                  <span>
                    <span className="block text-sm font-medium">{day.title}</span>
                    <span className="mt-0.5 block text-xs leading-relaxed text-paper/45">{day.body}</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="mt-14">
          <p className="mono-label text-lime">FAQ</p>
          <h2 className="display mt-2 text-3xl">Before you commit.</h2>
          <div className="mt-5 divide-y divide-line border-y border-line">
            {faqs.map((item) => (
              <details key={item.q} className="group py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-medium [&::-webkit-details-marker]:hidden">
                  {item.q}
                  <span className="text-paper/30 transition group-open:rotate-45">+</span>
                </summary>
                <p className="mt-2 max-w-2xl pr-6 text-sm leading-relaxed text-paper/50">{item.a}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="mt-14">
          <div className="flex items-end justify-between gap-4">
            <h2 className="display text-2xl">Other papers</h2>
            <Link href="/exams" className="inline-flex items-center gap-1 text-xs text-lime">
              All exams <ExternalLink className="h-3 w-3" />
            </Link>
          </div>
          <div className="mt-5 grid gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {others.map((item) => (
              <Link
                key={item.slug}
                href={`/exams/${item.slug}`}
                className="ink-card p-4 transition hover:border-lime/40"
              >
                <span className="mono-label text-paper/30">{item.short}</span>
                <span className="mt-6 block text-sm font-semibold">{item.name}</span>
                <DaysLeft date={item.date} className="mt-1 block text-[11px] text-paper/40" />
              </Link>
            ))}
          </div>
        </section>

        <p className="mt-10 max-w-2xl text-[11px] leading-relaxed text-paper/25">{examDisclaimer}</p>
      </main>
    </div>
  );
}
