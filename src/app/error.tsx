"use client";

import Link from "next/link";
import { AlertTriangle, ArrowRight, RotateCcw } from "lucide-react";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="grid min-h-dvh place-items-center bg-ink px-5 py-16">
      <div className="ink-card w-full max-w-md p-7 text-center">
        <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-paper/5 text-lime">
          <AlertTriangle className="h-5 w-5" />
        </span>
        <h1 className="display mt-4 text-4xl">Kuch atak gaya.</h1>
        <p className="mt-2 text-sm leading-relaxed text-paper/45">
          Page load nahi hua. Tumhara local progress safe hai. Ek baar retry karo, warna desk par wapas chalo.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            type="button"
            onClick={reset}
            className="inline-flex h-11 items-center gap-2 rounded-full bg-lime px-5 text-sm font-semibold text-ink"
          >
            <RotateCcw className="h-4 w-4" /> Try again
          </button>
          <Link
            href="/app"
            className="inline-flex h-11 items-center gap-2 rounded-full border border-paper/25 px-5 text-sm font-semibold text-paper"
          >
            The desk <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </main>
  );
}
