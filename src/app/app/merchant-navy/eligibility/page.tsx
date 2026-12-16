"use client";

import { useMemo, useState } from "react";
import { BadgeCheck, CircleAlert, HeartPulse, ShieldCheck } from "lucide-react";
import {
  MerchantNavyCheckList,
  MerchantNavyHeader,
  MerchantNavyPetGuide,
  MerchantNavySetupCard,
  MerchantNavyTabs,
} from "@/components/merchant-navy/merchant-navy-ui";
import { ButtonLink } from "@/components/ui/button";
import { PageLoader } from "@/components/ui/page-loader";
import { toneStyles, type Tone } from "@/lib/accents";
import { merchantNavyEligibility, type MerchantNavyEligibilityInput } from "@/lib/merchant-navy";
import { useMounted } from "@/lib/use-mounted";
import { cn } from "@/lib/utils";

const streams: MerchantNavyEligibilityInput["stream"][] = ["PCM", "PCB", "Commerce", "Arts", "Diploma"];

const statusTone: Record<string, Tone> = {
  "Strong fit": "lime",
  Possible: "butter",
  "Check official": "tangerine",
};

export default function MerchantNavyEligibilityPage() {
  const mounted = useMounted();
  const [stream, setStream] = useState<MerchantNavyEligibilityInput["stream"]>("PCM");
  const [percentage, setPercentage] = useState(70);
  const [age, setAge] = useState(18);
  const [medicalFit, setMedicalFit] = useState(true);
  const [colourVisionNormal, setColourVisionNormal] = useState(true);
  const [maths, setMaths] = useState(true);
  const [physics, setPhysics] = useState(true);
  const [chemistry, setChemistry] = useState(true);

  const results = useMemo(
    () =>
      merchantNavyEligibility({
        stream,
        percentage,
        age,
        medicalFit,
        colourVisionNormal,
        maths,
        physics,
        chemistry,
      }),
    [stream, percentage, age, medicalFit, colourVisionNormal, maths, physics, chemistry],
  );

  if (!mounted) return <PageLoader label="Eligibility check kar rahe hain" />;

  return (
    <div className="mx-auto max-w-5xl">
      <MerchantNavyHeader
        kicker="Eligibility"
        title={
          <>
            Know your route <span className="serif italic">before the form.</span>
          </>
        }
        body="This is a practical screen, not a legal rulebook. It shows which Merchant Navy routes usually fit your profile and which ones need an official check."
        actions={
          <>
            <ButtonLink href="/app/merchant-navy/companies" variant="outline" size="md">
              Check official desks
            </ButtonLink>
            <ButtonLink href="/app/merchant-navy/interview" size="md">
              Interview coach
            </ButtonLink>
          </>
        }
      />
      <MerchantNavyTabs active="/app/merchant-navy/eligibility" />

      <div className="mt-6 grid gap-4 lg:grid-cols-[1.05fr_0.95fr]">
        <section className="ink-card p-4 sm:p-6">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-lime text-ink">
              <BadgeCheck className="h-5 w-5" strokeWidth={2.5} />
            </span>
            <div>
              <p className="mono-label text-lime">Your profile</p>
              <h2 className="display text-2xl">Five inputs. Real clarity.</h2>
            </div>
          </div>

          <p className="mt-5 text-xs font-semibold uppercase tracking-wider text-paper/40">Class 12 stream</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {streams.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setStream(item)}
                aria-pressed={stream === item}
                className={cn(
                  "min-h-10 rounded-full border px-4 text-xs font-semibold transition",
                  stream === item
                    ? "border-lime bg-lime text-ink"
                    : "border-line text-paper/50 hover:border-lime/50 hover:text-paper",
                )}
              >
                {item}
              </button>
            ))}
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-paper/40">
                Percentage <span className="text-lime">{percentage}%</span>
              </span>
              <input
                type="range"
                min={30}
                max={100}
                value={percentage}
                onChange={(event) => setPercentage(Number(event.target.value))}
                className="mt-3 h-2 w-full accent-lime"
              />
            </label>
            <label className="block">
              <span className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-paper/40">
                Age <span className="text-sky">{age}</span>
              </span>
              <input
                type="range"
                min={14}
                max={35}
                value={age}
                onChange={(event) => setAge(Number(event.target.value))}
                className="mt-3 h-2 w-full accent-sky"
              />
            </label>
          </div>

          <div className="mt-6 space-y-2">
            {[
              { label: "Medically fit", value: medicalFit, set: setMedicalFit, icon: HeartPulse },
              { label: "Normal colour vision", value: colourVisionNormal, set: setColourVisionNormal, icon: ShieldCheck },
              { label: "Physics", value: physics, set: setPhysics, icon: BadgeCheck },
              { label: "Chemistry", value: chemistry, set: setChemistry, icon: BadgeCheck },
              { label: "Mathematics", value: maths, set: setMaths, icon: BadgeCheck },
            ].map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => item.set(!item.value)}
                aria-pressed={item.value}
                className={cn(
                  "flex min-h-12 w-full items-center justify-between gap-3 rounded-xl border px-3.5 text-left text-xs font-semibold transition",
                  item.value
                    ? "border-lime/60 bg-lime/10 text-paper"
                    : "border-line text-paper/40 hover:border-paper/30",
                )}
              >
                <span className="flex items-center gap-2">
                  <item.icon className="h-4 w-4" /> {item.label}
                </span>
                <span className={cn("rounded-full px-2.5 py-1 text-[10px]", item.value ? "bg-lime text-ink" : "bg-paper/10")}>
                  {item.value ? "Yes" : "No"}
                </span>
              </button>
            ))}
          </div>

          <p className="mt-5 flex items-start gap-2 text-[11px] leading-relaxed text-paper/35">
            <CircleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            Final eligibility is set by the course, institute or company notification. This screen is for direction, not admission.
          </p>
        </section>

        <div className="space-y-3">
          {results.map((result) => {
            const style = toneStyles[statusTone[result.status] ?? "butter"];
            return (
              <article key={result.course} className={cn("rounded-[1.35rem] border-2 border-ink p-4 text-ink sm:p-5", style.bg, style.solidShadow)}>
                <div className="flex items-start justify-between gap-3">
                  <h2 className="display text-xl leading-snug">{result.course}</h2>
                  <span className="shrink-0 rounded-full border border-ink/25 bg-paper/50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider">
                    {result.status}
                  </span>
                </div>
                <p className="mt-2 text-xs font-medium leading-relaxed text-ink/70">{result.reason}</p>
                <MerchantNavyCheckList items={[result.next]} />
              </article>
            );
          })}
        </div>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-[1fr_1fr]">
        <MerchantNavySetupCard compact />
        <MerchantNavyPetGuide
          title="Not sure about a rule?"
          body="Ask PET with your exact board, subjects and marks. It will explain the route without acting like a counsellor with a commission."
          prompt={`I am a ${stream} student with ${percentage}% and ${age} years age. Medical fit: ${medicalFit}. Colour vision normal: ${colourVisionNormal}. Which Merchant Navy routes should I explore?`}
          actions={[
            { label: "PCM vs PCB", prompt: "Explain PCM vs PCB eligibility for DNS, B.Sc Nautical Science and Marine Engineering." },
            { label: "Medical standards", prompt: "Explain Merchant Navy medical and colour-vision standards honestly." },
          ]}
          tone="butter"
        />
      </div>
    </div>
  );
}
