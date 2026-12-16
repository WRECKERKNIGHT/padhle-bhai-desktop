"use client";

import { useMemo, useState } from "react";
import { HelpCircle, Lightbulb, Search, ShieldCheck } from "lucide-react";
import {
  MerchantNavyHeader,
  MerchantNavyPetGuide,
  MerchantNavySetupCard,
  MerchantNavyTabs,
} from "@/components/merchant-navy/merchant-navy-ui";
import { askPet } from "@/components/practice/ask-pet";
import { ButtonLink } from "@/components/ui/button";
import { PageLoader } from "@/components/ui/page-loader";
import { merchantNavyDoubts } from "@/lib/merchant-navy";
import { useMounted } from "@/lib/use-mounted";
import { cn } from "@/lib/utils";

const categories = [
  "All",
  "Medical",
  "Fees",
  "Selection",
  "Companies",
  "Colleges",
  "Eligibility",
  "Life at sea",
] as const;

export default function MerchantNavyDoubtsPage() {
  const mounted = useMounted();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<(typeof categories)[number]>("All");

  const items = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return merchantNavyDoubts.filter((item) => {
      const matchesQuery = !needle || `${item.question} ${item.answer}`.toLowerCase().includes(needle);
      const matchesCategory = category === "All" || item.category === category;
      return matchesQuery && matchesCategory;
    });
  }, [query, category]);

  if (!mounted) return <PageLoader label="Merchant Navy doubts khul rahe hain" />;

  return (
    <div className="mx-auto max-w-5xl">
      <MerchantNavyHeader
        kicker="Navy doubts"
        title={
          <>
            Ask before <span className="serif italic">an agent asks you.</span>
          </>
        }
        body="Medical, fees, bonds, documents, selection and life at sea. Start with a clear answer, then take the confusing part to PET."
        actions={
          <>
            <ButtonLink href="/app/doubt" variant="outline" size="md">
              Doubt Solver
            </ButtonLink>
            <ButtonLink href="/app/merchant-navy" size="md">
              Control room
            </ButtonLink>
          </>
        }
      />
      <MerchantNavyTabs active="/app/merchant-navy/doubts" />

      <MerchantNavyPetGuide
        title="PET knows this lane."
        body="Ask in Hinglish, ask with your exact course, ask with your fear. That is how you get an answer you can actually use."
        prompt="I have doubts about Merchant Navy medical standards, fees, sponsorship and life at sea. Explain them one by one in simple Hinglish."
        actions={[
          { label: "Colour vision", prompt: "Does colour blindness affect Merchant Navy deck cadet selection?" },
            { label: "Fee trap check", prompt: "How do I compare Merchant Navy course fees and avoid scams?" },
          { label: "First contract", prompt: "What should I expect in my first Merchant Navy contract?" },
        ]}
        tone="mint"
      />

      <section className="ink-card mt-6 p-4 sm:p-5">
        <label className="relative block">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-paper/30" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value.slice(0, 100))}
            placeholder="Search medical, fees, bond, documents, sea life..."
            className="h-12 w-full rounded-full border border-line bg-ink-2 pl-11 pr-4 text-sm text-paper outline-none focus:border-lime"
          />
        </label>
        <div className="mt-4 flex flex-wrap gap-2">
          {categories.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setCategory(item)}
              aria-pressed={category === item}
              className={cn(
                "min-h-10 rounded-full border px-3.5 text-[11px] font-semibold transition",
                category === item
                  ? "border-butter bg-butter text-ink"
                  : "border-line text-paper/45 hover:border-butter/60 hover:text-paper",
              )}
            >
              {item}
            </button>
          ))}
        </div>
      </section>

      <section className="mt-6 grid gap-3 lg:grid-cols-2">
        {items.map((item) => (
          <article key={item.id} className="ink-card flex flex-col p-4 sm:p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-2">
                <HelpCircle className="mt-0.5 h-4 w-4 shrink-0 text-butter" />
                <h2 className="text-sm font-semibold leading-snug text-paper/85">{item.question}</h2>
              </div>
              <span className="shrink-0 rounded-full border border-line px-2.5 py-1 text-[10px] text-paper/40">{item.category}</span>
            </div>
            <p className="mt-3 flex-1 text-xs leading-relaxed text-paper/50">{item.answer}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => askPet({ prompt: item.petPrompt, subject: "Merchant Navy", topic: item.category })}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-lime/40 px-3.5 text-[11px] font-semibold text-lime transition hover:bg-lime/10"
              >
                <Lightbulb className="h-3.5 w-3.5" /> Ask PET
              </button>
              <span className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-line px-3.5 text-[10px] uppercase tracking-wider text-paper/30">
                <ShieldCheck className="h-3.5 w-3.5" /> No agent pitch
              </span>
            </div>
          </article>
        ))}
      </section>

      {!items.length ? (
        <div className="ink-card mt-4 p-8 text-center">
          <p className="display text-2xl">No doubt matched.</p>
          <p className="mt-2 text-xs text-paper/40">Ask PET directly. It handles the messy questions too.</p>
        </div>
      ) : null}

      <div className="mt-6">
        <MerchantNavySetupCard compact />
      </div>
    </div>
  );
}
