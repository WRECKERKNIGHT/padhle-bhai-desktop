"use client";

import { useEffect, useState } from "react";
import { FlaskConical, X } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";

const STORAGE_KEY = "padhle-beta-2-0-4";

export function BetaNote() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        if (window.localStorage.getItem(STORAGE_KEY) !== "seen") setOpen(true);
      } catch {
        setOpen(true);
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  function dismiss() {
    try {
      window.localStorage.setItem(STORAGE_KEY, "seen");
    } catch {
      // Private mode can block storage; the dialog should still close.
    }
    setOpen(false);
  }

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="beta-title"
      className="fixed inset-0 z-[80] grid place-items-end bg-ink/70 p-4 backdrop-blur-sm sm:place-items-center"
    >
      <section className="paper-card relative w-full max-w-md overflow-hidden p-6">
        <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-berry/25 blur-2xl" />
        <button
          type="button"
          onClick={dismiss}
          aria-label="Dismiss beta note"
          className="absolute right-4 top-4 rounded-full border border-ink/15 p-1.5 text-ink/45 transition hover:bg-ink hover:text-paper"
        >
          <X className="h-4 w-4" />
        </button>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-ink px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-lime">
          <FlaskConical className="h-3 w-3" /> Open beta 2.0.12
        </span>
        <h2 id="beta-title" className="display mt-4 text-4xl leading-none text-ink">
          Desk naya hai. <span className="serif italic text-ink/45">Tum bhi test karo.</span>
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-ink/60">
          Notes ab chapter-first hain, resources profile se set hote hain, aur pet thoda zyada context yaad
          rakhta hai. Kuch rough edges mil sakte hain. Feedback seedha chat mein bhej do.
        </p>
        <div className="mt-5 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={dismiss}
            className="inline-flex h-10 items-center rounded-full bg-ink px-5 text-xs font-semibold text-paper transition hover:bg-ink-3"
          >
            Chalo, desk dekhte hain
          </button>
          <ButtonLink href="/app/notes" variant="outline" size="sm" className="border-ink/25 text-ink/70 hover:text-ink">
            New notes
          </ButtonLink>
        </div>
      </section>
    </div>
  );
}
