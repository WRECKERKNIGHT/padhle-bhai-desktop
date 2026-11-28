"use client";

import Link from "next/link";
import { ArrowRight, Clock } from "lucide-react";
import { useStore } from "@/lib/store";
import { useMounted } from "@/lib/use-mounted";
import { percent } from "@/lib/utils";

export function MockHistory() {
  const mounted = useMounted();
  const mockResults = useStore((state) => state.mockResults);

  if (!mounted) {
    return <div className="h-24 animate-pulse rounded-2xl bg-paper/5" />;
  }

  if (mockResults.length === 0) {
    return (
      <p className="rounded-2xl border border-line bg-ink px-4 py-3 text-xs text-paper/40">
        No timed mock yet. Your first score is the honest baseline — not a verdict.
      </p>
    );
  }

  return (
    <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line">
      {mockResults.slice(0, 3).map((mock) => (
        <li key={mock.id} className="flex items-center gap-3 bg-ink px-4 py-3">
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-lime/10 text-lime">
            <Clock className="h-3.5 w-3.5" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-xs font-medium text-paper/75">
              {mock.score}/{mock.maxScore} · {percent(mock.correct, mock.attempted)}% accuracy
            </span>
            <span className="block text-[10px] text-paper/35">
              {new Date(mock.takenAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" })} ·{" "}
              {mock.label} · {mock.skipped} skipped
            </span>
          </span>
          <Link href="/app/test/mock" className="text-[11px] text-lime hover:underline">
            Retake
          </Link>
        </li>
      ))}
      <li className="bg-ink px-4 py-2.5 text-right">
        <Link href="/app/mistakes" className="inline-flex items-center gap-1 text-[11px] font-medium text-lime">
          Fix the wrong ones <ArrowRight className="h-3 w-3" />
        </Link>
      </li>
    </ul>
  );
}
