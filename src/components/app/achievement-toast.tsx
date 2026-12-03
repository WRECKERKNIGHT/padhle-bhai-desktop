"use client";

import { useEffect, useRef, useState } from "react";
import { Sparkles, X } from "lucide-react";
import { MemeSticker } from "@/components/brand/meme-stickers";
import { sendStudyWin } from "@/lib/native/notifications";
import { stickerById, type StickerId } from "@/lib/stickers";
import { useStore } from "@/lib/store";
import { useMounted } from "@/lib/use-mounted";

const SEEN_KEY = "padhle:seen-stickers";

function readSeen(): Set<StickerId> | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(SEEN_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? new Set(parsed as StickerId[]) : null;
  } catch {
    return null;
  }
}

function writeSeen(seen: Set<StickerId>) {
  try {
    window.localStorage.setItem(SEEN_KEY, JSON.stringify([...seen]));
  } catch {
    return;
  }
}

export function AchievementToast() {
  const mounted = useMounted();
  const stickers = useStore((state) => state.stickers);
  const [queue, setQueue] = useState<StickerId[]>([]);
  const current = queue[0] ?? null;
  const seenRef = useRef<Set<StickerId>>(new Set());
  const initialized = useRef(false);

  useEffect(() => {
    if (!mounted || initialized.current) return;
    initialized.current = true;
    const saved = readSeen();
    if (!saved) {
      seenRef.current = new Set(stickers);
      writeSeen(seenRef.current);
      return;
    }
    seenRef.current = saved;
  }, [mounted, stickers]);

  useEffect(() => {
    if (!mounted || !initialized.current) return;
    const fresh = stickers.filter((id) => !seenRef.current.has(id));
    if (fresh.length === 0) return;
    fresh.forEach((id) => seenRef.current.add(id));
    writeSeen(seenRef.current);
    setQueue((items) => [...items, ...fresh]);
  }, [mounted, stickers]);

  useEffect(() => {
    if (!current) return;
    const sticker = stickerById.get(current);
    if (sticker) {
      void sendStudyWin(`${sticker.label} unlocked`, sticker.note);
    }
    const timer = window.setTimeout(() => setQueue((items) => items.slice(1)), 5200);
    return () => window.clearTimeout(timer);
  }, [current]);

  if (!current) return null;
  const sticker = stickerById.get(current);
  if (!sticker) return null;

  return (
    <div className="pointer-events-none fixed inset-x-3 bottom-24 z-[80] flex justify-center lg:inset-x-auto lg:bottom-6 lg:right-6 lg:justify-end">
      <div
        role="status"
        aria-live="polite"
        className="pointer-events-auto flex w-full max-w-sm items-center gap-3 rounded-[1.4rem] border border-paper/15 bg-ink-2 p-3 pr-2 shadow-[0_20px_60px_rgba(0,0,0,0.45)]"
      >
        <MemeSticker
          art={sticker.art}
          tone={sticker.tone === "lime" ? "lime" : "paper"}
          rotate={-4}
          className="h-16 w-16 shrink-0 rounded-xl shadow-[3px_3px_0_0_#0B0B0C]"
        />
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-lime">
            <Sparkles className="h-3 w-3" />
            Sticker unlocked
          </p>
          <p className="mt-0.5 truncate text-sm font-semibold">{sticker.label}</p>
          <p className="truncate text-[11px] text-paper/45">{sticker.note}</p>
        </div>
        <button
          type="button"
          onClick={() => setQueue((items) => items.slice(1))}
          aria-label="Dismiss achievement"
          className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-paper/35 transition hover:bg-paper/10 hover:text-paper"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
