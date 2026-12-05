"use client";

import { Printer } from "lucide-react";

export function BookPrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="inline-flex min-h-10 items-center gap-2 rounded-full bg-ink px-4 text-[11px] font-semibold text-paper transition hover:bg-ink-2"
    >
      <Printer className="h-3.5 w-3.5" />
      Print / Save PDF
    </button>
  );
}
