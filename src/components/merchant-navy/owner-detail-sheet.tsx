"use client";

import { ArrowLeft, ArrowRight, BadgeCheck, Building2, CalendarDays, Check, ClipboardCheck, ExternalLink, GraduationCap, Lightbulb, Mic, ShieldCheck, Wallet } from "lucide-react";
import {
  MerchantNavyHeader,
  MerchantNavyPetGuide,
  MerchantNavyTabs,
} from "@/components/merchant-navy/merchant-navy-ui";
import { ButtonLink } from "@/components/ui/button";
import { toneStyles } from "@/lib/accents";
import type { MerchantNavyOwnerDetail } from "@/lib/merchant-navy";

const listHref = (kind: MerchantNavyOwnerDetail["kind"]) =>
  kind === "company" ? "/app/merchant-navy/companies" : "/app/merchant-navy/colleges";

export function MerchantNavyOwnerDetailSheet({ detail }: { detail: MerchantNavyOwnerDetail }) {
  const isCompany = detail.kind === "company";
  const Icon = isCompany ? Building2 : GraduationCap;

  return (
    <div className="mx-auto max-w-6xl">
      <MerchantNavyHeader
        kicker={`${isCompany ? "Company" : "College"} detail sheet`}
        title={
          <>
            {detail.name} <span className="serif italic">before you apply.</span>
          </>
        }
        body={detail.tagline}
        actions={
          <>
            <ButtonLink href={listHref(detail.kind)} variant="outline" size="md">
              <ArrowLeft className="h-4 w-4" /> Back to list
            </ButtonLink>
            <ButtonLink href="/app/merchant-navy/forms" size="md">
              <CalendarDays className="h-4 w-4" /> August forms
            </ButtonLink>
          </>
        }
      />
      <MerchantNavyTabs active={listHref(detail.kind)} />

      <section className="mt-6 grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="ink-card p-4 sm:p-6">
          <span className="relative grid h-11 w-11 place-items-center overflow-hidden rounded-xl border-2 border-ink bg-lime text-ink">
            <Icon className="h-5 w-5" strokeWidth={2.4} />
            {detail.logoUrl ? (
              <img src={detail.logoUrl} alt="" width={28} height={28} className="absolute inset-0 m-auto h-7 w-7 object-contain" onError={(e) => { e.currentTarget.style.display = "none"; }} />
            ) : null}
          </span>
          <p className="display mt-5 text-3xl leading-snug">Official link first. Opinion later.</p>
          <p className="mt-3 text-sm leading-relaxed text-paper/55">{detail.overview}</p>
          <div className="mt-5 flex flex-wrap gap-1.5">
            {detail.badges.map((badge) => (
              <span key={badge} className="rounded-full border border-line px-2.5 py-1 text-[10px] text-paper/45">{badge}</span>
            ))}
          </div>
          <div className="mt-5 flex flex-wrap gap-2">
            {detail.officialUrl ? (
              <a
                href={detail.officialUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-lime/45 bg-lime/10 px-4 text-xs font-semibold text-lime transition hover:bg-lime/20"
              >
                Official page <ExternalLink className="h-3.5 w-3.5" />
              </a>
            ) : null}
            {detail.applyUrl ? (
              <a
                href={detail.applyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-sky/40 bg-sky/10 px-4 text-xs font-semibold text-sky transition hover:bg-sky/20"
              >
                Apply link <ExternalLink className="h-3.5 w-3.5" />
              </a>
            ) : null}
            {!detail.officialUrl && !detail.applyUrl ? (
              <span className="inline-flex min-h-11 items-center rounded-full border border-line px-4 text-xs text-paper/40">
                Verify on official source
              </span>
            ) : null}
          </div>
        </div>

        <div className="space-y-3">
          {detail.quickFacts.map((fact) => {
            const style = toneStyles[fact.tone];
            return (
              <div key={fact.label} className={`rounded-[1.25rem] border-2 border-ink p-4 text-ink ${style.bg} ${style.solidShadow}`}>
                <p className="mono-label text-ink/50">{fact.label}</p>
                <p className="display mt-1 text-xl leading-snug">{fact.value}</p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="mt-6 grid gap-4 md:grid-cols-2">
        <div className="ink-card p-4 sm:p-5">
          <p className="mono-label flex items-center gap-1.5 text-lime">
            <ClipboardCheck className="h-3.5 w-3.5" /> Selection map
          </p>
          <ol className="mt-3 space-y-2">
            {detail.process.map((step, index) => (
              <li key={step} className="flex items-start gap-2.5 text-xs leading-relaxed text-paper/60">
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-lime text-[10px] font-bold text-ink">{index + 1}</span>
                {step}
              </li>
            ))}
          </ol>
        </div>
        <div className="ink-card p-4 sm:p-5">
          <p className="mono-label flex items-center gap-1.5 text-sky">
            <ShieldCheck className="h-3.5 w-3.5" /> Non-negotiables
          </p>
          <ul className="mt-3 space-y-2">
            {detail.checkpoints.map((item) => (
              <li key={item} className="flex items-start gap-2 text-xs leading-relaxed text-paper/60">
                <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-lime" strokeWidth={3} />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="mt-6 grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="ink-card p-4 sm:p-5">
          <p className="mono-label flex items-center gap-1.5 text-tangerine">
            <BadgeCheck className="h-3.5 w-3.5" /> Documents to keep ready
          </p>
          <ul className="mt-3 space-y-2">
            {detail.documents.map((item) => (
              <li key={item} className="flex items-start gap-2 text-xs leading-relaxed text-paper/55">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-tangerine" />
                {item}
              </li>
            ))}
          </ul>
          <div className="mt-5 rounded-2xl border border-line bg-paper/[0.03] p-4">
            <p className="mono-label flex items-center gap-1.5 text-butter">
              <Wallet className="h-3.5 w-3.5" /> Fee reality
            </p>
            <p className="display mt-2 text-2xl">{detail.feeLabel}</p>
            <p className="mt-2 text-[11px] leading-relaxed text-paper/40">{detail.feeNote}</p>
          </div>
        </div>
        <div className="ink-card p-4 sm:p-5">
          <p className="mono-label flex items-center gap-1.5 text-berry">
            <Lightbulb className="h-3.5 w-3.5" /> Interview focus
          </p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {detail.interviewTips.map((item) => (
              <span key={item} className="rounded-full border border-berry/30 bg-berry/10 px-3 py-1.5 text-[11px] text-berry">{item}</span>
            ))}
          </div>
          <div className="mt-5 rounded-2xl border border-line bg-paper/[0.03] p-4">
            <p className="text-xs leading-relaxed text-paper/50">
              Use the prep lane to build answers for these focus areas, then test them in a timed mock interview.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <ButtonLink
                href={detail.shortName
                  ? `/app/merchant-navy/interview-prep?company=${encodeURIComponent(detail.shortName)}`
                  : "/app/merchant-navy/interview-prep"}
                size="sm"
              >
                Build answers
              </ButtonLink>
              {detail.shortName ? (
                <ButtonLink
                  href={`/app/merchant-navy/written?company=${encodeURIComponent(detail.shortName)}`}
                  variant="outline"
                  size="sm"
                >
                  Written pack
                </ButtonLink>
              ) : null}
              <ButtonLink href="/app/merchant-navy/interview/mock" variant="outline" size="sm">
                <Mic className="h-3.5 w-3.5" /> Mock
              </ButtonLink>
            </div>
          </div>
        </div>
      </section>

      <div className="mt-6 grid gap-4 lg:grid-cols-[1fr_0.8fr]">
        <MerchantNavyPetGuide
          title="Before you pay or sign."
          body={`Ask PET what to verify on the official ${isCompany ? "company" : "institute"} page, what documents matter, and which questions to ask before committing.`}
          prompt={`Help me prepare for ${detail.name}. Explain the official checks, documents, fee questions and interview focus I should verify.`}
          actions={[
            { label: "Fee questions", prompt: `What should I ask about ${detail.name} fees and refund rules before applying?` },
            { label: "Interview drill", prompt: `Give me 5 likely ${detail.name} interview questions with answer frames.` },
          ]}
          tone={isCompany ? "sky" : "lime"}
        />
        <section className="ink-card flex flex-col justify-between p-5">
          <div>
            <p className="mono-label text-lime">One more move</p>
            <h2 className="display mt-1 text-2xl">Add this to your form tracker.</h2>
            <p className="mt-2 text-xs leading-relaxed text-paper/45">
              The August checklist keeps forms, official links and the exact fee you enter in one place.
            </p>
          </div>
          <ButtonLink href="/app/merchant-navy/forms" variant="outline" size="md" className="mt-5 self-start">
            Open checklist <ArrowRight className="h-4 w-4" />
          </ButtonLink>
        </section>
      </div>
    </div>
  );
}
