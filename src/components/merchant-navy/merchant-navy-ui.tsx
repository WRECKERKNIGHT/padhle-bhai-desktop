"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { ArrowRight, Check, ExternalLink, Sparkles } from "lucide-react";
import { MerchantNavyLogoMark } from "@/components/brand/merchant-navy-logo";
import { Pet } from "@/components/pet/pet";
import { ButtonLink } from "@/components/ui/button";
import { askPet } from "@/components/practice/ask-pet";
import { toneStyles, type Tone, type ToneStyle } from "@/lib/accents";
import {
  loadMerchantNavySetup,
  merchantNavyBatches,
  merchantNavyYears,
  saveMerchantNavySetup,
  type MerchantNavyBatch,
  type MerchantNavyTip,
} from "@/lib/merchant-navy";
import { cn } from "@/lib/utils";

export type { Tone } from "@/lib/accents";
export type MerchantNavyPetAction = { label: string; prompt: string };

export const merchantNavyToneStyles: Record<Tone, ToneStyle> = {
  ...toneStyles,
  lime: {
    ...toneStyles.lime,
    text: "text-gold",
    bg: "bg-gold",
    soft: "bg-gold/15",
    fainter: "bg-gold/[0.07]",
    border: "border-gold/35",
    borderSolid: "border-gold",
    gradient: "bg-gradient-to-br from-gold/35 via-gold/10 to-transparent",
    shadow: "shadow-[0_18px_50px_-22px_rgba(244,201,93,0.55)]",
    ring: "ring-gold/40",
    from: "from-gold/30",
    solid: "bg-gold text-navy",
    solidSoft: "bg-gold/25 text-navy",
    solidText: "text-gold",
  },
};

export function MerchantNavyHeader({
  kicker,
  title,
  body,
  actions,
}: {
  kicker: string;
  title: ReactNode;
  body: string;
  actions?: ReactNode;
}) {
  return (
    <section className="relative overflow-hidden rounded-[1.5rem] border border-foam/10 bg-[#0F1C2E] px-5 pb-6 pt-7 text-foam sm:px-7 sm:pb-7 sm:pt-9">
      <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-3xl">
          <p className="mono-label flex items-center gap-2 text-gold">
            <MerchantNavyLogoMark className="h-5 w-5" /> {kicker}
          </p>
          <h1 className="display mt-2 text-4xl leading-none sm:text-6xl">{title}</h1>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-foam/70 sm:text-base">{body}</p>
        </div>
        {actions ? <div className="flex flex-wrap gap-2">{actions}</div> : null}
      </div>
    </section>
  );
}

export function MerchantNavyTabs({ active }: { active?: string }) {
  const tabs: Array<{ href: string; label: string; external?: boolean }> = [
    { href: "/app/merchant-navy", label: "Control room" },
    { href: "/app/merchant-navy/eligibility", label: "Eligibility" },
    { href: "/app/merchant-navy/interview-prep", label: "Interview prep" },
    { href: "/app/merchant-navy/interview/etiquette", label: "Etiquettes" },
    { href: "/app/merchant-navy/interview/mock", label: "Mock interview" },
    { href: "/app/merchant-navy/written", label: "Mock Test" },
    { href: "/app/merchant-navy/study", label: "Study guide" },
    { href: "/app/merchant-navy/companies", label: "Companies" },
    { href: "/app/merchant-navy/colleges", label: "Colleges" },
    { href: "/app/merchant-navy/forms", label: "August forms" },
    { href: "/app/merchant-navy/doubts", label: "Doubts" },
    { href: "/ship-3d/", label: "3D Ship Explorer", external: true },
  ];
  return (
    <nav aria-label="Merchant Navy sections" className="mn-tabs -mx-1 mt-5 flex snap-x gap-2 overflow-x-auto px-1 pb-2">
      {tabs.map((tab) => {
        const cls = cn(
          "inline-flex min-h-10 shrink-0 snap-start items-center rounded-full border px-4 text-xs font-semibold transition",
          active === tab.href
            ? "border-gold bg-gold text-navy"
            : "border-foam/20 text-foam/55 hover:border-gold/60 hover:text-gold",
        );
        return "external" in tab && tab.external ? (
          <a key={tab.href} href={tab.href} className={cls}>
            {tab.label}
          </a>
        ) : (
          <Link key={tab.href} href={tab.href} aria-current={active === tab.href ? "page" : undefined} className={cls}>
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function MerchantNavySetupCard({ compact = false }: { compact?: boolean }) {
  const [batch, setBatch] = useState<MerchantNavyBatch>(() => loadMerchantNavySetup()?.batch ?? "August");
  const [year, setYear] = useState(() => loadMerchantNavySetup()?.year ?? merchantNavyYears[0]);

  function choose(nextBatch: MerchantNavyBatch, nextYear: number) {
    setBatch(nextBatch);
    setYear(nextYear);
    saveMerchantNavySetup(nextBatch, nextYear);
  }

  return (
    <section className="rounded-[1.5rem] border border-foam/10 bg-[#111317] p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="mono-label text-gold">Your target</p>
          <h2 className="display mt-1 text-2xl">Which batch are you chasing?</h2>
        </div>
        <p className="mono-label text-foam/35">Saved on this device</p>
      </div>
      <p className="mt-2 text-xs leading-relaxed text-foam/50">
        We use this to organise your prep route and the next drill. The form desk shows the August cycle; verify your official notice. Nothing is sent anywhere.
      </p>
      {!compact ? (
        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          {merchantNavyBatches.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => choose(item, year)}
              aria-pressed={batch === item}
              className={cn(
                "min-h-12 rounded-xl border px-4 text-left text-sm font-semibold transition",
                batch === item
                  ? "border-gold bg-gold text-navy"
                  : "border-gold/25 text-foam/60 hover:border-gold/60 hover:text-foam",
              )}
            >
              {item} batch
              <span className="mt-0.5 block text-[10px] font-normal opacity-65">
                {item === "August" ? "Main intake cycle" : "Secondary cycle"}
              </span>
            </button>
          ))}
        </div>
      ) : null}
      <div className="mt-3 flex flex-wrap gap-2">
        {merchantNavyYears.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => choose(batch, item)}
            aria-pressed={year === item}
            className={cn(
              "min-h-10 rounded-full border px-4 text-xs font-semibold transition",
              year === item
                ? "border-buoy bg-buoy text-navy"
                : "border-gold/25 text-foam/50 hover:border-buoy/60 hover:text-foam",
            )}
          >
            {item}
          </button>
        ))}
      </div>
    </section>
  );
}

export function MerchantNavyPetGuide({
  title,
  body,
  prompt,
  actions = [],
  tone = "lime",
}: {
  title: string;
  body: string;
  prompt: string;
  actions?: MerchantNavyPetAction[];
  tone?: Tone;
}) {
  const style = merchantNavyToneStyles[tone];
  return (
    <section className="relative flex min-w-0 flex-col justify-between gap-4 overflow-hidden rounded-[1.5rem] border border-foam/10 bg-[#111317] p-5 text-foam sm:p-6">
      <div className="flex min-w-0 flex-col gap-4 sm:flex-row sm:items-start">
        <div className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl border border-foam/15 bg-[#0F1C2E]">
          <Pet mood="focus" color="lime" kind="blob" accessory="headphones" size={52} float={false} name="PET" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="mono-label flex items-center gap-1.5 text-gold">
            <Sparkles className="h-3.5 w-3.5" /> PET is your mentor here
          </p>
          <h2 className="display mt-1 text-2xl text-foam">{title}</h2>
          <p className="mt-2 text-sm leading-relaxed text-foam/60">{body}</p>
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        <ButtonLink href="/app/pet" size="md" className="min-w-[140px] bg-lime text-ink hover:bg-lime/90">
          Open PET <ArrowRight className="h-4 w-4" />
        </ButtonLink>
        <button
          type="button"
          onClick={() => askPet({ prompt, subject: "Merchant Navy", topic: "Merchant Navy" })}
          className={cn("min-h-11 rounded-full border px-4 text-xs font-semibold text-foam transition hover:brightness-125", style.border, style.fainter)}
        >
          Ask PET this now
        </button>
        {actions.map((action) => (
          <button
            key={action.label}
            type="button"
            onClick={() => askPet({ prompt: action.prompt, subject: "Merchant Navy", topic: "Merchant Navy" })}
            className="min-h-11 rounded-full border border-foam/15 px-4 text-xs font-semibold text-foam/70 transition hover:border-gold/50 hover:text-gold"
          >
            {action.label}
          </button>
        ))}
      </div>
    </section>
  );
}

export function MerchantNavyLaneCard({
  href,
  title,
  body,
  icon: Icon,
  tone = "lime",
  meta,
}: {
  href: string;
  title: string;
  body: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  tone?: Tone;
  meta?: string;
}) {
  const style = toneStyles[tone];
  return (
    <Link
      href={href}
      className="group relative flex min-h-[168px] flex-col overflow-hidden rounded-[1.35rem] border border-foam/10 bg-[#111317] p-4 text-foam transition hover:border-gold/45 hover:bg-[#0F1C2E] motion-reduce:transition-none sm:p-5"
    >
      <div className="flex items-start justify-between gap-3">
        <span className={cn("grid h-10 w-10 place-items-center rounded-xl border", style.border, style.fainter, style.text)}>
          <Icon className="h-5 w-5" strokeWidth={2.4} />
        </span>
        {meta ? (
          <span className="rounded-full border border-gold/30 bg-gold/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-gold">
            {meta}
          </span>
        ) : null}
      </div>
      <h3 className="display mt-5 text-2xl leading-none">{title}</h3>
      <p className="mt-2 flex-1 text-xs leading-relaxed text-foam/60">{body}</p>
      <span className="mt-4 inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-gold">
        Open lane <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0" />
      </span>
    </Link>
  );
}

export function MerchantNavyStatusPill({ status }: { status: "Open" | "Not announced" | "Check official" }) {
  const tone: Tone = status === "Open" ? "lime" : status === "Not announced" ? "berry" : "butter";
  return (
    <span className={cn("rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider", toneStyles[tone].border, toneStyles[tone].fainter, toneStyles[tone].text)}>
      {status}
    </span>
  );
}

export function MerchantNavyTipStrip({ tips }: { tips: MerchantNavyTip[] }) {
  return (
    <section className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {tips.map((tip) => {
        const style = toneStyles[tip.tone];
        return (
          <article key={tip.title} className="rounded-[1.25rem] border border-foam/10 bg-[#111317] p-4 text-foam">
            <p className={cn("display text-lg", style.text)}>{tip.title}</p>
            <p className="mt-1.5 text-xs leading-relaxed text-foam/60">{tip.body}</p>
          </article>
        );
      })}
    </section>
  );
}

export function MerchantNavyOfficialLink({ href, label }: { href: string; label: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-gold/45 px-3.5 text-xs font-semibold text-gold transition hover:border-gold hover:bg-gold/10"
    >
      {label} <ExternalLink className="h-3.5 w-3.5" />
    </a>
  );
}

export function MerchantNavyCheckList({ items }: { items: string[] }) {
  return (
    <ul className="mt-3 space-y-2">
      {items.map((item) => (
        <li key={item} className="flex items-start gap-2 text-xs leading-relaxed text-paper/55">
          <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold" strokeWidth={3} />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}
