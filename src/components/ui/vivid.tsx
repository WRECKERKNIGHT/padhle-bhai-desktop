import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { toneStyles, type Tone } from "@/lib/accents";
import { cn } from "@/lib/utils";

export function VividStat({
  tone,
  icon: Icon,
  value,
  label,
  hint,
  href,
  className,
}: {
  tone: Tone;
  icon: LucideIcon;
  value: React.ReactNode;
  label: string;
  hint?: string;
  href?: string;
  className?: string;
}) {
  const t = toneStyles[tone];
  const body = (
    <>
      <div className="flex items-start justify-between gap-2">
        <span className="grid h-9 w-9 place-items-center rounded-xl border-2 border-ink/20 bg-paper/45 text-ink">
          <Icon className="h-4 w-4" strokeWidth={2.4} />
        </span>
        {hint ? (
          <span className="rounded-full border border-ink/20 bg-paper/35 px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.12em] text-ink/60">
            {hint}
          </span>
        ) : null}
      </div>
      <p className="display mt-3 text-3xl leading-none sm:text-4xl">{value}</p>
      <p className="mt-1.5 text-xs font-semibold leading-snug opacity-65">{label}</p>
    </>
  );

  const classes = cn(
    "relative overflow-hidden rounded-[1.5rem] border-2 border-ink p-4 text-ink sm:p-5",
    t.bg,
    t.solidShadow,
    href && "transition hover:-translate-y-0.5",
    className,
  );

  if (href) {
    return (
      <Link href={href} className={classes}>
        {body}
      </Link>
    );
  }

  return <div className={classes}>{body}</div>;
}

export function VividStatGrid({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("grid gap-3 sm:grid-cols-3", className)}>{children}</div>;
}

export function VividIcon({
  tone,
  icon: Icon,
  size = "md",
  className,
}: {
  tone: Tone;
  icon: LucideIcon;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const t = toneStyles[tone];
  const sizeClass = size === "sm" ? "h-8 w-8 rounded-xl" : size === "lg" ? "h-12 w-12 rounded-2xl" : "h-10 w-10 rounded-xl";
  const iconClass = size === "sm" ? "h-3.5 w-3.5" : size === "lg" ? "h-5 w-5" : "h-4 w-4";
  return (
    <span className={cn("grid shrink-0 place-items-center border-2 border-ink text-ink", t.bg, t.solidShadow, sizeClass, className)}>
      <Icon className={iconClass} strokeWidth={2.4} />
    </span>
  );
}

export function VividPanel({
  tone,
  children,
  className,
}: {
  tone: Tone;
  children: React.ReactNode;
  className?: string;
}) {
  const t = toneStyles[tone];
  return (
    <div className={cn("relative overflow-hidden rounded-[1.5rem] border-2 border-ink p-4 text-ink sm:p-5", t.bg, t.solidShadow, className)}>
      {children}
    </div>
  );
}
