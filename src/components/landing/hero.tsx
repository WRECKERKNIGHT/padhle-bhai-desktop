"use client";

import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";
import { ArrowRight, Check, Download } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { DeskScene } from "@/components/landing/desk-scene";
import { ArrowDoodle, Spark, Zap } from "@/components/brand/stickers";

const proof = ["No signup to try", "25 min a day", "Your pet remembers"];

export function Hero() {
  const reduce = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 60, damping: 20 });
  const sy = useSpring(y, { stiffness: 60, damping: 20 });
  const layerX = useTransform(sx, [-0.5, 0.5], [18, -18]);
  const layerY = useTransform(sy, [-0.5, 0.5], [14, -14]);

  function handleMove(event: React.MouseEvent<HTMLElement>) {
    if (reduce) return;
    const rect = event.currentTarget.getBoundingClientRect();
    x.set((event.clientX - rect.left) / rect.width - 0.5);
    y.set((event.clientY - rect.top) / rect.height - 0.5);
  }

  return (
    <section onMouseMove={handleMove} className="relative overflow-hidden pb-20 pt-10 sm:pb-28 sm:pt-16">
      <div className="pointer-events-none absolute inset-0 grid-lines opacity-70 [mask-image:radial-gradient(ellipse_at_50%_35%,black,transparent_72%)]" />
      <div className="pointer-events-none absolute -left-32 top-10 h-80 w-80 rounded-full bg-lime/10 blur-[100px]" />
      <div className="pointer-events-none absolute -right-24 bottom-0 h-96 w-96 rounded-full bg-paper/5 blur-[110px]" />

      <div className="container-bhai relative">
        <div className="grid items-center gap-16 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10">
          <motion.div
            initial={reduce ? undefined : { opacity: 0, y: 18 }}
            animate={reduce ? undefined : { opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-line bg-ink-2/80 px-3.5 py-1.5 text-[11px] font-medium tracking-wide text-paper/70">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-lime opacity-60" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-lime" />
              </span>
              FREE · BUILT FOR THE 2027 ATTEMPT
            </span>

            <h1 className="display mt-6 text-[clamp(3.4rem,10vw,7.4rem)] text-balance">
              PADHLE
              <br />
              <span className="serif italic text-lime">MITTAR.</span>
            </h1>

            <p className="serif mt-5 max-w-md text-[clamp(1.35rem,3.2vw,1.9rem)] leading-tight text-paper/65">
              Exam to tujhe hi dene h, mittar.
            </p>

            <p className="mt-5 max-w-lg text-[15px] leading-relaxed text-paper-2 sm:text-base">
              Not another syllabus PDF. A desk that gives you three things to do today, remembers every
              mistake you'd rather forget, and a small creature that notices when you disappear.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <ButtonLink href="/start" size="lg">
                Start free — 2 min
                <ArrowRight className="h-4 w-4" />
              </ButtonLink>
              <ButtonLink href="/install" variant="outline" size="lg">
                <Download className="h-4 w-4" />
                Install app
              </ButtonLink>
              <ButtonLink href="/intro" variant="outline" size="lg">
                Watch intro
              </ButtonLink>
            </div>

            <ul className="mt-8 flex flex-wrap gap-x-5 gap-y-2">
              {proof.map((item) => (
                <li key={item} className="flex items-center gap-1.5 text-xs text-paper/50">
                  <Check className="h-3.5 w-3.5 text-lime" strokeWidth={3} />
                  {item}
                </li>
              ))}
            </ul>
          </motion.div>

          <motion.div style={reduce ? undefined : { x: layerX, y: layerY }} className="relative">
            <motion.div
              className="pointer-events-none absolute -left-10 top-4 z-20 hidden text-paper/70 sm:block"
              animate={reduce ? undefined : { y: [0, 12, 0], rotate: [-8, 4, -8] }}
              transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
            >
              <ArrowDoodle className="h-20 w-24 -scale-x-100" />
            </motion.div>
            <motion.div
              className="pointer-events-none absolute -right-6 top-0 z-20 text-lime"
              animate={reduce ? undefined : { rotate: [0, 18, 0], scale: [1, 1.08, 1] }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
            >
              <Zap className="h-12 w-12" />
            </motion.div>
            <DeskScene />
            <div className="pointer-events-none absolute -bottom-16 right-10 hidden items-center gap-2 text-paper/35 sm:flex">
              <Spark className="h-5 w-5" />
              <span className="mono-label">made for the 3am revision</span>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
