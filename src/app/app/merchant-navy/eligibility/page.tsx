"use client";

import { useMemo, useState } from "react";
import {
  BadgeCheck,
  BookOpenCheck,
  CircleAlert,
  ClipboardCheck,
  FileCheck2,
  HeartPulse,
  ShieldCheck,
  Ship,
  Sparkles,
  Waves,
} from "lucide-react";
import {
  MerchantNavyCheckList,
  MerchantNavyHeader,
  MerchantNavyPetGuide,
  MerchantNavyTabs,
} from "@/components/merchant-navy/merchant-navy-ui";
import { ButtonLink } from "@/components/ui/button";
import { PageLoader } from "@/components/ui/page-loader";
import { toneStyles, type Tone } from "@/lib/accents";
import {
  merchantNavyDetailedEligibility,
  type MerchantNavyDetailedEligibilityInput,
  type MerchantNavyEligibilityCheckStatus,
} from "@/lib/merchant-navy";
import { useMounted } from "@/lib/use-mounted";
import { cn } from "@/lib/utils";

const streams: MerchantNavyDetailedEligibilityInput["stream"][] = ["PCM", "PCB", "Commerce", "Arts", "Diploma"];

const statusTone: Record<MerchantNavyEligibilityCheckStatus, Tone> = {
  Ready: "lime",
  Likely: "butter",
  "Needs check": "tangerine",
  Blocked: "berry",
};

function ToggleRow({
  label,
  hint,
  icon: Icon,
  value,
  onChange,
}: {
  label: string;
  hint: string;
  icon: typeof HeartPulse;
  value: boolean;
  onChange: (next: boolean) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onChange(!value)}
      aria-pressed={value}
      className={cn(
        "flex min-h-14 w-full items-center justify-between gap-3 rounded-xl border px-3.5 py-3 text-left transition",
        value
          ? "border-lime/60 bg-lime/10 text-paper"
          : "border-line text-paper/45 hover:border-paper/30 hover:text-paper/70",
      )}
    >
      <span className="flex items-start gap-2.5">
        <Icon className="mt-0.5 h-4 w-4 shrink-0" />
        <span>
          <span className="block text-xs font-semibold">{label}</span>
          <span className="mt-0.5 block text-[10px] leading-relaxed text-paper/35">{hint}</span>
        </span>
      </span>
      <span className={cn("shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold", value ? "bg-lime text-ink" : "bg-paper/10")}>
        {value ? "Yes" : "No"}
      </span>
    </button>
  );
}

function MarkInput({ label, value, onChange }: { label: string; value: number; onChange: (next: number) => void }) {
  return (
    <label className="block">
      <span className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-paper/40">
        {label} <span className="text-lime">{value}%</span>
      </span>
      <input
        type="range"
        min={0}
        max={100}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="mt-3 h-2 w-full accent-lime"
      />
    </label>
  );
}

export default function MerchantNavyEligibilityPage() {
  const mounted = useMounted();
  const [stream, setStream] = useState<MerchantNavyDetailedEligibilityInput["stream"]>("PCM");
  const [percentage, setPercentage] = useState(70);
  const [physicsMarks, setPhysicsMarks] = useState(70);
  const [chemistryMarks, setChemistryMarks] = useState(65);
  const [mathsMarks, setMathsMarks] = useState(70);
  const [englishMarks, setEnglishMarks] = useState(65);
  const [age, setAge] = useState(19);
  const [backlogs, setBacklogs] = useState(0);
  const [medicalFit, setMedicalFit] = useState(true);
  const [colourVisionNormal, setColourVisionNormal] = useState(true);
  const [eyesightCorrectable, setEyesightCorrectable] = useState(true);
  const [hearingNormal, setHearingNormal] = useState(true);
  const [tattooPolicyOk, setTattooPolicyOk] = useState(true);
  const [availableForSea, setAvailableForSea] = useState(true);

  const result = useMemo(
    () =>
      merchantNavyDetailedEligibility({
        stream,
        percentage,
        physicsMarks,
        chemistryMarks,
        mathsMarks,
        englishMarks,
        age,
        backlogs,
        medicalFit,
        colourVisionNormal,
        eyesightCorrectable,
        hearingNormal,
        tattooPolicyOk,
        availableForSea,
      }),
    [
      stream,
      percentage,
      physicsMarks,
      chemistryMarks,
      mathsMarks,
      englishMarks,
      age,
      backlogs,
      medicalFit,
      colourVisionNormal,
      eyesightCorrectable,
      hearingNormal,
      tattooPolicyOk,
      availableForSea,
    ],
  );

  if (!mounted) return <PageLoader label="Eligibility check kar rahe hain" />;

  return (
    <div className="mx-auto max-w-6xl">
      <MerchantNavyHeader
        kicker="Eligibility calculator"
        title={
          <>
            Academics, medicals, <span className="serif italic">real route fit.</span>
          </>
        }
        body="This screen checks the things that actually decide a Merchant Navy application: subjects, marks, age, backlogs, colour vision, medical readiness and willingness for sea life. Final rules always come from official notices."
        actions={
          <>
            <ButtonLink href="/app/merchant-navy/forms" variant="outline" size="md">
              Check forms
            </ButtonLink>
            <ButtonLink href="/app/merchant-navy/interview-prep" size="md">
              Interview prep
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
              <h2 className="display text-2xl">Move one slider. See the route change.</h2>
            </div>
          </div>

          <div className="mt-6">
            <p className="mono-label text-paper/35">Class 12 stream</p>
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
          </div>

          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <MarkInput label="Overall percentage" value={percentage} onChange={setPercentage} />
            <MarkInput label="English" value={englishMarks} onChange={setEnglishMarks} />
            <MarkInput label="Physics" value={physicsMarks} onChange={setPhysicsMarks} />
            <MarkInput label="Chemistry" value={chemistryMarks} onChange={setChemistryMarks} />
            <MarkInput label="Mathematics" value={mathsMarks} onChange={setMathsMarks} />
            <label className="block">
              <span className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-paper/40">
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

          <label className="mt-6 block">
            <span className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-paper/40">
              Active backlogs <span className="text-tangerine">{backlogs}</span>
            </span>
            <input
              type="range"
              min={0}
              max={10}
              value={backlogs}
              onChange={(event) => setBacklogs(Number(event.target.value))}
              className="mt-3 h-2 w-full accent-tangerine"
            />
          </label>

          <div className="mt-6 border-t border-line pt-5">
            <p className="mono-label flex items-center gap-1.5 text-tangerine">
              <HeartPulse className="h-3.5 w-3.5" /> Medical & sea readiness
            </p>
            <div className="mt-3 space-y-2">
              <ToggleRow label="Medically fit" hint="Basic fitness as expected by approved medical rules" icon={HeartPulse} value={medicalFit} onChange={setMedicalFit} />
              <ToggleRow label="Normal colour vision" hint="Critical for many deck and cadet routes" icon={ShieldCheck} value={colourVisionNormal} onChange={setColourVisionNormal} />
              <ToggleRow label="Eyesight correctable" hint="Correctable with glasses where rules allow" icon={Sparkles} value={eyesightCorrectable} onChange={setEyesightCorrectable} />
              <ToggleRow label="Hearing normal" hint="No unmanaged hearing issue" icon={Waves} value={hearingNormal} onChange={setHearingNormal} />
              <ToggleRow label="Tattoo policy fits rules" hint="Visible tattoos must match company or institute rules" icon={ShieldCheck} value={tattooPolicyOk} onChange={setTattooPolicyOk} />
              <ToggleRow label="Ready for sea routine" hint="Long contracts, watches and time away from home" icon={Ship} value={availableForSea} onChange={setAvailableForSea} />
            </div>
          </div>

          <p className="mt-5 flex items-start gap-2 text-[11px] leading-relaxed text-paper/35">
            <CircleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            This is a practical screen, not an admission rulebook. Ask PET about your exact board, subjects and documents.
          </p>
        </section>

        <div className="space-y-4">
          <section className="ink-card p-4 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="mono-label text-sky">Your fit estimate</p>
                <h2 className="display mt-1 text-2xl">{result.headline}</h2>
              </div>
              <div className="grid h-20 w-20 place-items-center rounded-full border-4 border-ink bg-lime text-ink shadow-[4px_4px_0_0_#0B0B0C]">
                <span className="display text-2xl">{result.score}</span>
              </div>
            </div>
            <div className="mt-4 h-2 overflow-hidden rounded-full bg-paper/10" aria-label={`Fit score ${result.score} out of 100`}>
              <div className="h-full rounded-full bg-lime transition-all" style={{ width: `${result.score}%` }} />
            </div>
            <p className="mt-4 text-xs leading-relaxed text-paper/50">{result.summary}</p>
          </section>

          <div className="space-y-3">
            {result.routeChecks.map((check) => {
              const tone = statusTone[check.status];
              const style = toneStyles[tone];
              return (
                <article key={check.id} className={cn("rounded-[1.35rem] border-2 border-ink p-4 text-ink sm:p-5", style.bg, style.solidShadow)}>
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="display text-xl leading-snug">{check.title}</h3>
                    <span className="shrink-0 rounded-full border border-ink/25 bg-paper/50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider">
                      {check.status}
                    </span>
                  </div>
                  <p className="mt-2 text-xs font-medium leading-relaxed text-ink/70">{check.detail}</p>
                  <p className="mt-3 flex items-start gap-2 text-[11px] font-semibold leading-relaxed text-ink/60">
                    <ClipboardCheck className="mt-0.5 h-3.5 w-3.5 shrink-0" /> {check.action}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <section className="ink-card p-4 sm:p-5">
          <p className="mono-label flex items-center gap-1.5 text-lime">
            <FileCheck2 className="h-3.5 w-3.5" /> Documents to arrange
          </p>
          <MerchantNavyCheckList items={result.documentChecklist} />
        </section>
        <section className="ink-card p-4 sm:p-5">
          <p className="mono-label flex items-center gap-1.5 text-tangerine">
            <BookOpenCheck className="h-3.5 w-3.5" /> Next moves
          </p>
          <MerchantNavyCheckList items={result.nextSteps} />
        </section>
      </div>

      <div className="mt-6">
        <MerchantNavyPetGuide
          title="Not sure about one rule?"
          body="Ask PET with your exact board, subjects, marks and medical details. It will explain the route without acting like a counsellor with a commission."
          prompt={`${result.petPrompt} Stream: ${stream}, overall ${percentage}%, English ${englishMarks}%, Physics ${physicsMarks}%, Chemistry ${chemistryMarks}%, Maths ${mathsMarks}%, age ${age}, backlogs ${backlogs}. Medical fit: ${medicalFit}. Colour vision normal: ${colourVisionNormal}.`}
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
