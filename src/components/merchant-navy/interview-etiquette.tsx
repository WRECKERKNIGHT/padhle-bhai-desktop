"use client";

import { useState } from "react";
import { CheckCircle2, ChevronDown, Sparkles } from "lucide-react";
import {
  MerchantNavyHeader,
  MerchantNavyPetGuide,
  MerchantNavyTabs,
} from "@/components/merchant-navy/merchant-navy-ui";
import { askPet } from "@/components/practice/ask-pet";
import { Button, ButtonLink } from "@/components/ui/button";
import { merchantNavyEtiquetteSections } from "@/lib/merchant-navy-etiquette";
import { cn } from "@/lib/utils";

const tone = {
  lime: "border-lime/45 bg-lime/10",
  sky: "border-sky/45 bg-sky/10",
  tangerine: "border-tangerine/45 bg-tangerine/10",
  butter: "border-butter/45 bg-butter/10",
  berry: "border-berry/45 bg-berry/10",
  mint: "border-mint/45 bg-mint/10",
} as const;

export function MerchantNavyInterviewEtiquette() {
  const [open, setOpen] = useState<string>(merchantNavyEtiquetteSections[0]?.id ?? "");
  return (
    <div className="mx-auto max-w-6xl">
      <MerchantNavyHeader
        kicker="Interview etiquette"
        title={<>Look calm. <span className="serif italic">Sound officer-ready.</span></>}
        body="Small behaviour signals big traits. Use this before every mock and real sponsorship interview: entry, posture, voice, nerves, confidence, and the psychology panel actually reads."
        actions={
          <>
            <ButtonLink href="/app/merchant-navy/interview-prep" variant="outline" size="md">Question bank</ButtonLink>
            <ButtonLink href="/app/merchant-navy/interview/mock" size="md">Mock interview</ButtonLink>
          </>
        }
      />
      <MerchantNavyTabs active="/app/merchant-navy/interview/etiquette" />

      <section className="mt-6 grid gap-3 sm:grid-cols-3">
        {[
          { k: "10 sec", v: "first impression window" },
          { k: "30-60 sec", v: "most answers" },
          { k: "1 rule", v: "clear, honest, respectful" },
        ].map((s) => (
          <div key={s.k} className="ink-card p-4">
            <p className="display text-3xl text-lime">{s.k}</p>
            <p className="mt-1 text-xs uppercase tracking-[0.14em] text-paper/45">{s.v}</p>
          </div>
        ))}
      </section>

      <div className="mt-6 space-y-3">
        {merchantNavyEtiquetteSections.map((section) => {
          const isOpen = open === section.id;
          return (
            <section key={section.id} className={cn("ink-card overflow-hidden border", tone[section.tone])}>
              <button
                type="button"
                onClick={() => setOpen(isOpen ? "" : section.id)}
                className="flex w-full items-center justify-between gap-4 p-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime sm:p-5"
                aria-expanded={isOpen}
              >
                <div>
                  <p className="mono-label text-paper/45">{section.points.length} points</p>
                  <h2 className="display mt-1 text-2xl sm:text-3xl">{section.title}</h2>
                  <p className="mt-1 text-sm text-paper/60">{section.summary}</p>
                </div>
                <ChevronDown className={cn("h-5 w-5 shrink-0 text-paper/50 transition", isOpen && "rotate-180")} />
              </button>
              {isOpen ? (
                <div className="border-t border-line px-4 pb-4 pt-4 sm:px-5 sm:pb-5">
                  <div className="grid gap-3 md:grid-cols-2">
                    {section.points.map((point) => (
                      <div key={point.label} className="rounded-2xl border border-line bg-ink-2/70 p-4">
                        <div className="flex items-start gap-2">
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-lime" />
                          <div>
                            <p className="text-sm font-semibold text-paper">{point.label}</p>
                            <p className="mt-1 text-sm leading-relaxed text-paper/60">{point.detail}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="mt-4">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        askPet({
                          prompt: `Act as a Merchant Navy interview coach. Teach me "${section.title}" for a sponsorship interview. Give: do, don't, one short script I can speak, and one drill. Keep it practical and calm. Points: ${section.points.map((p) => `${p.label}: ${p.detail}`).join(" | ")}`,
                          subject: "Merchant Navy interview etiquette",
                          topic: section.title,
                        })
                      }
                    >
                      <Sparkles className="h-4 w-4" /> Practice this with PET
                    </Button>
                  </div>
                </div>
              ) : null}
            </section>
          );
        })}
      </div>

      <div className="mt-6">
        <MerchantNavyPetGuide
          title="PET etiquette coach"
          body="Etiquette is not acting. It is calm discipline made visible. Pick one section, practice it in mock, then ask PET to correct your words and body-language script."
          prompt="I am preparing for a Merchant Navy sponsorship interview. Coach me on etiquette, body language, confidence, and how to answer calmly. Start by asking which part I struggle with: entry, sitting, eye contact, voice, nerves, or tricky questions."
          actions={[
            { label: "Mock my intro", prompt: "Take my Merchant Navy interview introduction and rate it on clarity, confidence, body language cues, and honesty. Then give a better 40-second version." },
            { label: "Calm my nerves", prompt: "I get nervous before Merchant Navy interviews. Give me a 5-minute pre-interview routine, breathing, and mindset script I can actually follow." },
            { label: "Body language audit", prompt: "Give me a body-language checklist for a Merchant Navy sponsorship interview: entry, sitting, hands, eyes, smile, voice, and exit. Include common mistakes." },
          ]}
        />
      </div>
    </div>
  );
}
