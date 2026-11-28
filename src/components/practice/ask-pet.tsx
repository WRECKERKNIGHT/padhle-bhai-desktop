"use client";

import { MessageCircle } from "lucide-react";

export type AskPetPayload = {
  prompt: string;
  subject?: string;
  topic?: string;
  options?: string[];
};

export function askPet(payload: AskPetPayload) {
  window.dispatchEvent(new CustomEvent<AskPetPayload>("padhle:ask-pet", { detail: payload }));
}

export function AskPetButton({ payload, className }: { payload: AskPetPayload; className?: string }) {
  return (
    <button
      type="button"
      onClick={() => askPet(payload)}
      className={
        className ??
        "inline-flex items-center gap-1.5 rounded-full border border-ink/20 px-3 py-1.5 text-[11px] font-semibold text-ink/60 transition hover:border-ink hover:text-ink"
      }
    >
      <MessageCircle className="h-3.5 w-3.5" />
      Ask your pet
    </button>
  );
}
