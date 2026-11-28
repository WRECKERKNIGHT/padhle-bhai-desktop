"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Check, Flame, Timer } from "lucide-react";
import { Pet } from "@/components/pet/pet";
import { Spark, Tape } from "@/components/brand/stickers";
import { cn } from "@/lib/utils";

const missions = [
  { title: "Fix 1 mistake", meta: "Rotational motion", done: true },
  { title: "Run a 60s drill", meta: "Thermodynamics", done: false },
  { title: "Recall 1 card", meta: "Organic reagents", done: false },
];

export function DeskScene() {
  const reduce = useReducedMotion();

  return (
    <div className="relative mx-auto w-full max-w-[480px]">
      <motion.div
        className="absolute -left-6 -top-8 z-20 text-lime"
        animate={reduce ? undefined : { y: [0, -10, 0], rotate: [0, 12, 0] }}
        transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
      >
        <Spark className="h-9 w-9" />
      </motion.div>

      <motion.div
        className="absolute -right-4 top-24 z-20 rounded-2xl border border-line bg-ink px-3 py-2 text-[11px] font-medium text-paper shadow-xl"
        animate={reduce ? undefined : { y: [0, 9, 0], rotate: [-3, 2, -3] }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
      >
        <span className="flex items-center gap-1.5">
          <Timer className="h-3.5 w-3.5 text-lime" />
          25 min loop
        </span>
      </motion.div>

      <motion.div
        initial={reduce ? undefined : { opacity: 0, y: 24, rotate: 1 }}
        animate={reduce ? undefined : { opacity: 1, y: 0, rotate: -2 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className="paper-card relative z-10 -rotate-2 p-5 sm:p-7"
      >
        <Tape className="absolute -top-3 left-1/2 z-10 -translate-x-1/2" />

        <div className="flex items-start justify-between border-b border-ink/15 pb-4">
          <div>
            <p className="mono-label text-ink/45">Today · Day 12</p>
            <p className="display mt-1 text-3xl">The Desk</p>
          </div>
          <span className="flex items-center gap-1.5 rounded-full bg-ink px-3 py-1.5 text-xs font-semibold text-lime">
            <Flame className="h-3.5 w-3.5" />
            12
          </span>
        </div>

        <ul className="mt-4 space-y-1">
          {missions.map((mission) => (
            <li
              key={mission.title}
              className={cn(
                "flex items-center gap-3 rounded-2xl px-2 py-3",
                mission.done && "bg-ink/[0.045]",
              )}
            >
              <span
                className={cn(
                  "grid h-6 w-6 shrink-0 place-items-center rounded-full border-2 border-ink/70",
                  mission.done && "border-ink bg-ink text-lime",
                )}
              >
                {mission.done && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
              </span>
              <span className="min-w-0 flex-1">
                <span className={cn("block text-sm font-semibold", mission.done && "line-through opacity-45")}>
                  {mission.title}
                </span>
                <span className="block text-xs text-ink/50">{mission.meta}</span>
              </span>
              <span className="mono-label text-ink/35">{mission.done ? "done" : "→"}</span>
            </li>
          ))}
        </ul>

        <div className="mt-5 flex items-center justify-between border-t border-ink/15 pt-4">
          <span className="mono-label text-ink/45">1 of 3 done</span>
          <span className="rounded-full border border-ink/20 px-3 py-1 text-[11px] font-semibold text-ink/60">
            ~22 min left
          </span>
        </div>
      </motion.div>

      <motion.div
        className="absolute -bottom-6 -right-4 z-20 sm:-right-10"
        animate={reduce ? undefined : { y: [0, -8, 0] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
      >
        <div className="relative">
          <div className="absolute -top-9 right-4 rounded-2xl rounded-br-sm bg-ink px-3 py-2 text-xs font-medium text-paper shadow-xl ring-1 ring-line">
            Aaj 3 kaam. Bas. <span className="text-lime">→</span>
          </div>
          <Pet mood="happy" color="lime" size={150} name="Bhai" />
        </div>
      </motion.div>

      <div className="absolute -bottom-2 -left-6 z-20 hidden -rotate-6 rounded-xl border border-ink/10 bg-[#efe1a8] px-3 py-2 text-[11px] font-semibold text-ink shadow-md sm:block">
        accuracy 78% ↑
      </div>
    </div>
  );
}
