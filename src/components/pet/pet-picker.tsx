"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Shuffle } from "lucide-react";
import { Pet, petPalettes } from "@/components/pet/pet";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import type { PetColor, PetMood } from "@/lib/types";

const colorOptions: PetColor[] = ["lime", "tangerine", "butter"];
const moodOptions: { id: PetMood; label: string }[] = [
  { id: "happy", label: "Happy" },
  { id: "idle", label: "Judgy" },
  { id: "sleepy", label: "Sleepy" },
  { id: "hype", label: "Unhinged" },
];

const names = ["Bhai", "Chintu", "Padhaku", "Golu", "Sharma ji ka beta"];

export function PetPicker() {
  const router = useRouter();
  const setDraftPet = useStore((state) => state.setDraftPet);
  const [name, setName] = useState("Bhai");
  const [color, setColor] = useState<PetColor>("lime");
  const [mood, setMood] = useState<PetMood>("happy");

  function shuffle() {
    const next = names[Math.floor(Math.random() * names.length)];
    setName(next);
    setMood("hype");
    window.setTimeout(() => setMood("happy"), 1400);
  }

  function adopt() {
    setDraftPet({ name: name.trim() || "Bhai", color });
    router.push("/start");
  }

  return (
    <div className="grid items-center gap-8 lg:grid-cols-[1fr_1.1fr]">
      <div className="relative order-2 flex items-end justify-center rounded-[2rem] border border-line bg-ink-2/60 px-6 pb-2 pt-10 lg:order-1">
        <div className="absolute left-5 top-5 mono-label text-paper/40">Live preview</div>
        <span
          className="absolute right-6 top-6 h-16 w-16 rounded-full blur-2xl"
          style={{ background: petPalettes[color].body, opacity: 0.35 }}
          aria-hidden
        />
        <Pet mood={mood} color={color} name={name} size={280} />
      </div>

      <div className="order-1 lg:order-2">
        <p className="mono-label text-lime">Adopt your bhai</p>
        <h2 className="display mt-3 text-4xl sm:text-5xl">A pet with separation anxiety.</h2>
        <p className="mt-4 max-w-md text-paper-2">
          It sits on your desk, eats your XP, and gets visibly dramatic when you skip a day. Name it something
          you'll regret.
        </p>

        <div className="mt-7 space-y-5">
          <label className="block">
            <span className="mono-label text-paper/50">Name</span>
            <div className="mt-2 flex gap-2">
              <input
                value={name}
                onChange={(event) => setName(event.target.value.slice(0, 18))}
                maxLength={18}
                placeholder="Bhai"
                className="h-12 w-full rounded-full border border-line bg-ink px-5 text-sm text-paper outline-none transition focus:border-lime"
              />
              <button
                type="button"
                onClick={shuffle}
                className="grid h-12 w-12 shrink-0 place-items-center rounded-full border border-line text-paper/60 transition hover:border-lime hover:text-lime"
                aria-label="Suggest a random name"
              >
                <Shuffle className="h-4 w-4" />
              </button>
            </div>
          </label>

          <div>
            <span className="mono-label text-paper/50">Colour</span>
            <div className="mt-2 flex flex-wrap gap-2">
              {colorOptions.map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => setColor(option)}
                  className={cn(
                    "flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-medium transition",
                    color === option
                      ? "border-lime text-paper"
                      : "border-line text-paper/60 hover:border-paper/40",
                  )}
                  aria-pressed={color === option}
                >
                  <span
                    className="h-3.5 w-3.5 rounded-full border border-ink/20"
                    style={{ background: petPalettes[option].body }}
                  />
                  {petPalettes[option].label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <span className="mono-label text-paper/50">Mood test</span>
            <div className="mt-2 flex flex-wrap gap-2">
              {moodOptions.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setMood(option.id)}
                  className={cn(
                    "rounded-full border px-4 py-2 text-xs font-medium transition",
                    mood === option.id
                      ? "border-lime bg-lime text-ink"
                      : "border-line text-paper/60 hover:border-paper/40",
                  )}
                  aria-pressed={mood === option.id}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={adopt}
          className="mt-7 inline-flex h-12 items-center gap-2 rounded-full bg-lime px-6 text-sm font-semibold text-ink transition hover:brightness-105"
        >
          Adopt {name.trim() || "Bhai"} & start
          <ArrowRight className="h-4 w-4" />
        </button>
        <p className="mt-3 text-xs text-paper/40">No signup needed. Guest mode keeps your pet in this browser.</p>
      </div>
    </div>
  );
}
