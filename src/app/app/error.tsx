"use client";

import Link from "next/link";
import { AlertTriangle, ArrowRight, RotateCcw } from "lucide-react";

export default function AppError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="mx-auto max-w-xl py-10">
      <div className="ink-card p-7 text-center">
        <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-paper/5 text-lime">
          <AlertTriangle className="h-5 w-5" />
        </span>
        <h1 className="display mt-4 text-4xl">Yeh section atak gaya.</h1>
        <p className="mt-2 text-sm leading-relaxed text-paper/45">
          Baaki app chal raha hai. Retry karo, ya desk par wapas jao. Progress local save mein hai.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            type="button"
            onClick={reset}
            className="inline-flex h-11 items-center gap-2 rounded-full bg-lime px-5 text-sm font-semibold text-ink"
          >
            <RotateCcw className="h-4 w-4" /> Retry
          </button>
          <Link
            href="/app"
            className="inline-flex h-11 items-center gap-2 rounded-full border border-paper/25 px-5 text-sm font-semibold text-paper"
          >
            The desk <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
