"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Pause, Play, SkipForward } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { Button, ButtonLink } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const scenes = [
  {
    kicker: "Scene 01 / 03:12 AM",
    head: "Syllabus",
    accent: "adhoora.",
    body: "Books khuli hain. Phone haath mein hai. Kaam kuch bhi nahi hua. Pehchante hain yeh feeling.",
    line: "The 3am revision loop",
  },
  {
    kicker: "Scene 02 / The problem",
    head: "Har app",
    accent: "library hai.",
    body: "Aur library raat 11 baje kaam ki nahi hoti. Tumhe pata hona chahiye — agle 25 minute kya karna hai.",
    line: "Too many tabs. No next step.",
  },
  {
    kicker: "Scene 03 / The desk",
    head: "Teen kaam.",
    accent: "Bas.",
    body: "Ek concept. Ek drill. Ek mistake jo wapas nahi hogi. Aaj ka plan itna chhota ki tu actually kar le.",
    line: "Three things, not thirty",
  },
  {
    kicker: "Scene 04 / The pet",
    head: "Koi",
    accent: "yaad rakhta hai.",
    body: "Tera Bhai streak dekhta hai. Gayab hua toh notice karega. Overdose nahi, bas ek chhota dhakka.",
    line: "A study pet with memory",
  },
  {
    kicker: "Scene 05 / Ab tera turn",
    head: "Padhle,",
    accent: "bhai.",
    body: "Exam to tujhe hi dene h bhai. Free hai. 2 minute setup. Aur haan — koi rank, koi league, koi competition nahi.",
    line: "Start the 2027 attempt",
  },
];

export default function IntroPage() {
  const router = useRouter();
  const reduce = useReducedMotion();
  const [scene, setScene] = useState(0);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    if (!playing || scene >= scenes.length - 1) return;
    const timer = window.setTimeout(() => setScene((value) => Math.min(value + 1, scenes.length - 1)), 3400);
    return () => window.clearTimeout(timer);
  }, [playing, scene]);

  const current = scenes[scene];
  const last = scene === scenes.length - 1;

  function skip() {
    router.push("/start");
  }

  return (
    <main className="relative flex min-h-dvh flex-col overflow-hidden bg-ink">
      <div className="pointer-events-none absolute inset-0 grid-lines opacity-50" />
      <div className="pointer-events-none absolute -left-40 top-1/4 h-96 w-96 rounded-full bg-lime/10 blur-[120px]" />
      <div className="pointer-events-none absolute -right-32 bottom-0 h-[28rem] w-[28rem] rounded-full bg-paper/5 blur-[120px]" />

      <header className="relative z-10 flex items-center justify-between gap-3 px-5 py-5 sm:px-8">
        <Link href="/" aria-label="PADHLE MITTAR home">
          <Logo />
        </Link>
        <div className="flex items-center gap-2">
          <span className="mono-label hidden text-paper/25 sm:block">The 60-second intro</span>
          <button
            type="button"
            onClick={skip}
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-line px-3.5 text-xs text-paper/50 transition hover:border-lime hover:text-lime"
          >
            Skip intro <SkipForward className="h-3.5 w-3.5" />
          </button>
        </div>
      </header>

      <section className="relative z-10 flex flex-1 items-center px-5 sm:px-8">
        <div className="mx-auto w-full max-w-5xl">
          <AnimatePresence mode="wait">
            <motion.div
              key={scene}
              initial={reduce ? false : { opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? undefined : { opacity: 0, y: -18 }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            >
              <p className="mono-label text-lime">{current.kicker}</p>
              <h1 className="display mt-5 text-[clamp(3.4rem,13vw,9rem)] text-balance">
                {current.head}
                <br />
                <span className="serif italic text-lime">{current.accent}</span>
              </h1>
              <p className="mt-6 max-w-xl text-[15px] leading-relaxed text-paper/55 sm:text-base">{current.body}</p>

              {last ? (
                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <ButtonLink href="/start" size="lg">
                    Start free <ArrowRight className="h-4 w-4" />
                  </ButtonLink>
                  <ButtonLink href="/app" variant="outline" size="lg">
                    Pehle desk dekhu
                  </ButtonLink>
                </div>
              ) : (
                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <Button onClick={() => setScene((value) => Math.min(value + 1, scenes.length - 1))} size="md">
                    Next scene <ArrowRight className="h-4 w-4" />
                  </Button>
                  <button
                    type="button"
                    onClick={() => setPlaying((value) => !value)}
                    className="inline-flex h-10 items-center gap-1.5 rounded-full px-3 text-xs text-paper/40 transition hover:text-paper"
                  >
                    {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                    {playing ? "Pause" : "Play"}
                  </button>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

      <footer className="relative z-10 px-5 pb-6 sm:px-8">
        <div className="mx-auto flex w-full max-w-5xl flex-col gap-4">
          <div className="flex items-center gap-2">
            {scenes.map((item, index) => (
              <button
                key={item.kicker}
                type="button"
                onClick={() => setScene(index)}
                aria-label={`Go to scene ${index + 1}`}
                aria-current={index === scene ? "true" : undefined}
                className="group relative h-1 flex-1 overflow-hidden rounded-full bg-paper/10"
              >
                {index < scene ? (
                  <span className="absolute inset-0 bg-lime/50" />
                ) : index === scene ? (
                  <motion.span
                    key={`${scene}-${playing}`}
                    className="absolute inset-y-0 left-0 bg-lime"
                    initial={{ width: last || !playing ? "100%" : 0 }}
                    animate={{ width: "100%" }}
                    transition={{ duration: last || !playing ? 0 : 3.4, ease: "linear" }}
                  />
                ) : null}
              </button>
            ))}
          </div>
          <div className="flex items-center justify-between gap-3">
            <p className={cn("mono-label text-paper/25", scene === 0 && "text-lime/70")}>{current.line}</p>
            <p className="mono-label text-paper/20">{String(scene + 1).padStart(2, "0")} / {String(scenes.length).padStart(2, "0")}</p>
          </div>
        </div>
      </footer>
    </main>
  );
}
