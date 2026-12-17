"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Building2, CalendarDays, CheckCircle2, Circle, ExternalLink, GraduationCap, Landmark, RotateCcw, Search, Wallet } from "lucide-react";
import {
  MerchantNavyHeader,
  MerchantNavyPetGuide,
  MerchantNavyTabs,
} from "@/components/merchant-navy/merchant-navy-ui";
import { Button, ButtonLink } from "@/components/ui/button";
import { PageLoader } from "@/components/ui/page-loader";
import {
  loadMerchantNavyFormState,
  merchantNavyAugustForms,
  saveMerchantNavyFormState,
  type MerchantNavyFormEntry,
  type MerchantNavyFormState,
} from "@/lib/merchant-navy";
import { useMounted } from "@/lib/use-mounted";
import { cn } from "@/lib/utils";

const filters = ["All", "authority", "company", "college"] as const;

function kindIcon(kind: MerchantNavyFormEntry["kind"]) {
  if (kind === "authority") return Landmark;
  if (kind === "company") return Building2;
  return GraduationCap;
}

function detailHref(entry: MerchantNavyFormEntry) {
  const id = entry.id.replace(/^(company|college)-/, "").replace(/-august$/, "");
  if (entry.kind === "company") return `/app/merchant-navy/companies/${id}`;
  if (entry.kind === "college") return `/app/merchant-navy/colleges/${id}`;
  return "";
}

function normalizeFee(value: unknown) {
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0 || value > 1000000) return null;
  return value;
}

export function MerchantNavyFormsChecklist() {
  const mounted = useMounted();
  const [state, setState] = useState<MerchantNavyFormState>(() => loadMerchantNavyFormState());
  const [filter, setFilter] = useState<(typeof filters)[number]>("All");
  const [query, setQuery] = useState("");

  const forms = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return merchantNavyAugustForms.filter((entry) => {
      const matchesFilter = filter === "All" || entry.kind === filter;
      const matchesQuery =
        !needle ||
        [entry.name, entry.owner, entry.stage, entry.formLabel, entry.note, ...entry.checklist]
          .join(" ")
          .toLowerCase()
          .includes(needle);
      return matchesFilter && matchesQuery;
    });
  }, [filter, query]);

  const doneCount = merchantNavyAugustForms.filter((entry) => state[entry.id]?.done).length;
  const withFeeCount = merchantNavyAugustForms.filter((entry) => {
    const fee = state[entry.id]?.done ? normalizeFee(state[entry.id]?.fee) : null;
    return fee !== null;
  }).length;
  const total = merchantNavyAugustForms.reduce((sum, entry) => {
    const fee = state[entry.id]?.done ? normalizeFee(state[entry.id]?.fee) : null;
    return sum + (fee ?? 0);
  }, 0);

  function update(id: string, patch: Partial<MerchantNavyFormState[string]>) {
    setState((previous) => {
      const base = previous[id] ?? { done: false, fee: null };
      const nextPatch = "fee" in patch ? { ...patch, fee: normalizeFee(patch.fee) } : patch;
      const next = { ...previous, [id]: { ...base, ...nextPatch } };
      saveMerchantNavyFormState(next);
      return next;
    });
  }

  function clearAll() {
    setState({});
    saveMerchantNavyFormState({});
  }

  if (!mounted) return <PageLoader label="August forms khul rahe hain" />;

  return (
    <div className="mx-auto max-w-6xl">
      <MerchantNavyHeader
        kicker="August form desk"
        title={
          <>
            Every form. <span className="serif italic">One honest total.</span>
          </>
        }
        body="IMU-CET, company forms and August college admissions in one checklist. Tick what you filled, enter the fee shown on the official page, and we will add it up on this device."
        actions={
          <>
            <ButtonLink href="/app/merchant-navy/companies" variant="outline" size="md">
              Company desks
            </ButtonLink>
            <ButtonLink href="/app/merchant-navy/colleges" size="md">
              College routes
            </ButtonLink>
          </>
        }
      />
      <MerchantNavyTabs active="/app/merchant-navy/forms" />

      <section className="mt-6 grid gap-3 sm:grid-cols-3">
        <div className="ink-card p-4 sm:p-5">
          <p className="mono-label text-lime">Forms filled</p>
          <p className="display mt-2 text-4xl">{doneCount}<span className="text-lg text-paper/30">/{merchantNavyAugustForms.length}</span></p>
          <p className="mt-1 text-[11px] text-paper/40">Tick only after the official submission is done.</p>
        </div>
        <div className="ink-card p-4 sm:p-5">
          <p className="mono-label text-tangerine">Fees entered</p>
          <p className="display mt-2 text-4xl">{withFeeCount}</p>
          <p className="mt-1 text-[11px] text-paper/40">Unknown fees are never counted as zero.</p>
        </div>
        <div className="rounded-[1.35rem] border-2 border-ink bg-lime p-4 text-ink shadow-[6px_6px_0_0_#0B0B0C] sm:p-5">
          <p className="mono-label text-ink/50">Your entered total</p>
          <p className="display mt-2 text-4xl">₹{total.toLocaleString("en-IN")}</p>
          <p className="mt-1 text-[11px] text-ink/60">Add the exact amount from each official form.</p>
        </div>
      </section>

      <section className="ink-card mt-6 p-4 sm:p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <label className="relative block flex-1">
            <span className="sr-only">Search form, owner or checklist item</span>
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-paper/30" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value.slice(0, 100))}
              placeholder="Search form, owner or checklist item"
              aria-label="Search form, owner or checklist item"
              className="h-12 w-full rounded-full border border-line bg-ink-2 pl-11 pr-4 text-sm text-paper outline-none focus-visible:ring-2 focus-visible:ring-lime focus:border-lime"
            />
          </label>
          <div className="flex flex-wrap gap-2">
            {filters.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setFilter(item)}
                aria-pressed={filter === item}
                className={cn(
                  "min-h-10 rounded-full border px-4 text-xs font-semibold capitalize transition",
                  filter === item
                    ? "border-lime bg-lime text-ink"
                    : "border-line text-paper/50 hover:border-lime/50 hover:text-paper",
                )}
              >
                {item}
              </button>
            ))}
          </div>
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
          <p className="text-[11px] leading-relaxed text-paper/40">
            Fees change by cycle. We do not publish guessed amounts. Enter what the official form shows.
          </p>
          <Button variant="ghost" size="sm" onClick={clearAll} disabled={!doneCount && !withFeeCount}>
            <RotateCcw className="h-3.5 w-3.5" /> Clear saved data
          </Button>
        </div>
      </section>

      <section className="mt-8">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="mono-label text-lime">August checklist</p>
            <h2 className="display mt-1 text-3xl">{forms.length} forms in view</h2>
          </div>
          <span className="hidden text-xs text-paper/30 sm:block">Saved only on this device.</span>
        </div>
        <div className="mt-4 grid gap-3 lg:grid-cols-2">
          {forms.map((entry) => {
            const Icon = kindIcon(entry.kind);
            const item = state[entry.id] ?? { done: false, fee: null, note: "" };
            const displayFee = normalizeFee(item.fee);
            const href = detailHref(entry);
            return (
              <article
                key={entry.id}
                className={cn(
                  "ink-card flex flex-col p-4 sm:p-5 transition",
                  item.done ? "border-lime/60" : "",
                )}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="mono-label flex items-center gap-1.5 text-sky">
                      <Icon className="h-3.5 w-3.5" /> {entry.owner} · {entry.kind}
                    </p>
                    <h3 className="display mt-1 text-xl leading-snug">{entry.name}</h3>
                  </div>
                  <label className="flex shrink-0 items-center gap-2 rounded-full border border-line px-3 py-2 text-[11px] font-semibold text-paper/55">
                    <input
                      type="checkbox"
                      checked={item.done}
                      onChange={(event) => update(entry.id, { done: event.target.checked })}
                      className="h-4 w-4 accent-lime focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime"
                      aria-label={`Mark ${entry.name} form as filled`}
                    />
                    {item.done ? <CheckCircle2 className="h-4 w-4 text-lime" /> : <Circle className="h-4 w-4 text-paper/25" />}
                    {item.done ? "Filled" : "To do"}
                  </label>
                </div>

                <p className="mt-3 text-xs leading-relaxed text-paper/45">{entry.note}</p>
                <p className="mono-label mt-3 text-paper/30">{entry.stage}</p>
                <p className="mt-1 text-[11px] font-semibold text-paper/60">{entry.formLabel}</p>

                <ul className="mt-3 space-y-1.5">
                  {entry.checklist.map((task) => (
                    <li key={task} className="flex items-start gap-2 text-[11px] leading-relaxed text-paper/45">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-lime" />
                      {task}
                    </li>
                  ))}
                </ul>

                <div className="mt-4 grid gap-3 sm:grid-cols-[110px_1fr]">
                  <label className="block">
                    <span className="mono-label text-paper/30">Fee (₹)</span>
                    <input
                      type="number"
                      min={0}
                      max={1000000}
                      inputMode="numeric"
                      value={displayFee ?? ""}
                      onChange={(event) => {
                        const raw = event.target.value;
                        update(entry.id, { fee: raw === "" ? null : Number(raw) });
                      }}
                      placeholder="—"
                      className="mt-1.5 h-11 w-full rounded-xl border border-line bg-ink-2 px-3 text-sm text-paper outline-none focus-visible:ring-2 focus-visible:ring-lime focus:border-lime"
                      aria-label={`Fee entered for ${entry.name}`}
                    />
                  </label>
                  <label className="block">
                    <span className="mono-label text-paper/30">Your note</span>
                    <input
                      type="text"
                      value={item.note ?? ""}
                      onChange={(event) => update(entry.id, { note: event.target.value.slice(0, 120) })}
                      placeholder="deadline, receipt no, reminder"
                      className="mt-1.5 h-11 w-full rounded-xl border border-line bg-ink-2 px-3 text-xs text-paper outline-none focus-visible:ring-2 focus-visible:ring-lime focus:border-lime"
                      aria-label={`Note for ${entry.name}`}
                    />
                  </label>
                </div>
                <p className="mt-2 flex items-start gap-1.5 text-[10px] leading-relaxed text-paper/30">
                  <Wallet className="mt-0.5 h-3 w-3 shrink-0" /> {entry.feeNote}
                </p>

                <div className="mt-4 flex flex-wrap gap-2">
                  {entry.officialUrl ? (
                    <a
                      href={entry.officialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-lime/45 bg-lime/10 px-3.5 text-[11px] font-semibold text-lime transition hover:bg-lime/20"
                    >
                      Official notice <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  ) : null}
                  {entry.applyUrl ? (
                    <a
                      href={entry.applyUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-sky/40 bg-sky/10 px-3.5 text-[11px] font-semibold text-sky transition hover:bg-sky/20"
                    >
                      Apply link <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  ) : null}
                  {href ? (
                    <Link
                      href={href}
                      className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-line px-3.5 text-[11px] font-semibold text-paper/55 transition hover:border-paper/40"
                    >
                      Detail sheet <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  ) : null}
                </div>
              </article>
            );
          })}
        </div>
        {!forms.length ? (
          <div className="ink-card mt-4 p-8 text-center">
            <CalendarDays className="mx-auto h-8 w-8 text-lime" />
            <p className="display mt-3 text-2xl">No form matched that filter.</p>
            <p className="mt-2 text-xs text-paper/40">Try another owner type or clear the search.</p>
          </div>
        ) : null}
      </section>

      <div className="mt-8">
        <MerchantNavyPetGuide
          title="Confused about which form first?"
          body="Ask PET to order the IMU-CET, company and college forms by deadline and dependency. It will not invent a deadline."
          prompt="Help me order my Merchant Navy August forms: IMU-CET, company forms and college forms. Explain what to check on official pages and what documents to keep ready."
          actions={[
            { label: "Document folder", prompt: "Make a document folder checklist for Merchant Navy August forms." },
            { label: "Fee questions", prompt: "What fee and refund questions should I ask before paying Merchant Navy form fees?" },
          ]}
          tone="lime"
        />
      </div>
    </div>
  );
}
