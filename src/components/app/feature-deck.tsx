import Link from "next/link";
import { ArrowUpRight, BookOpenCheck, Brain, Scale, Sparkles, Swords, Video } from "lucide-react";
import { cn } from "@/lib/utils";

const features = [
  {
    href: "/app/notes",
    label: "Notebook",
    line: "Class se chapter tak, seedha full page.",
    icon: BookOpenCheck,
    className: "bg-lime text-ink",
    tilt: "-rotate-1",
  },
  {
    href: "/app/weightage",
    label: "Marks map",
    line: "High-weight chapters pehle pakdo.",
    icon: Scale,
    className: "bg-berry text-ink",
    tilt: "rotate-1",
  },
  {
    href: "/app/lectures",
    label: "Lecture + AI",
    line: "Video ke saath bhai bhi available.",
    icon: Video,
    className: "bg-sky text-ink",
    tilt: "-rotate-[0.5deg]",
  },
  {
    href: "/app/mistakes",
    label: "Mistake vault",
    line: "Galtiyon ko dobara mat khareedo.",
    icon: Brain,
    className: "bg-paper text-ink",
    tilt: "rotate-[0.5deg]",
  },
  {
    href: "/app/battle",
    label: "1v1 battle",
    line: "Dost ko challenge, ego ko rest.",
    icon: Swords,
    className: "bg-mint text-ink",
    tilt: "rotate-1",
  },
  {
    href: "/app/resources",
    label: "Resource desk",
    line: "Verified links, no fake PDFs.",
    icon: Sparkles,
    className: "bg-butter text-ink",
    tilt: "-rotate-1",
  },
] as const;

export function FeatureDeck() {
  return (
    <section className="mt-7">
      <div className="flex items-end justify-between gap-3">
        <div>
          <p className="mono-label text-lime">Pick your next move</p>
          <h2 className="display mt-1 text-3xl">Desk ka shortcut deck.</h2>
        </div>
        <p className="hidden text-[11px] text-paper/30 sm:block">Ek card. Ek kaam. No menu hunting.</p>
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {features.map((feature) => (
          <Link
            key={feature.href}
            href={feature.href}
            className={cn(
              "group relative min-h-36 overflow-hidden rounded-2xl border-2 border-ink p-4 shadow-[4px_4px_0_0_#000] transition-transform duration-200 hover:-translate-y-1 motion-reduce:transform-none",
              feature.className,
              feature.tilt,
            )}
          >
            <div className="flex items-start justify-between gap-3">
              <feature.icon className="h-5 w-5" strokeWidth={2.2} />
              <ArrowUpRight className="h-4 w-4 opacity-40 transition group-hover:opacity-100" />
            </div>
            <p className="display mt-8 text-2xl leading-none">{feature.label}</p>
            <p className="mt-2 max-w-[22ch] text-xs font-medium leading-snug opacity-60">{feature.line}</p>
            <span className="pointer-events-none absolute -bottom-8 -right-6 h-24 w-24 rounded-full border-2 border-current opacity-10" />
          </Link>
        ))}
      </div>
    </section>
  );
}
