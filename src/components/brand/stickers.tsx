import { cn } from "@/lib/utils";

export function Spark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden className={cn("h-10 w-10", className)}>
      <path
        d="M50 2c3.4 26.8 18.2 42 45 48-26.8 6-41.6 21.2-45 48-3.4-26.8-18.2-42-45-48 26.8-6 41.6-21.2 45-48Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function Zap({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden className={cn("h-10 w-10", className)}>
      <path
        d="M58 2 16 58h26l-8 40 46-60H52l14-36Z"
        fill="currentColor"
        stroke="currentColor"
        strokeWidth="4"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ArrowDoodle({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 90" aria-hidden className={cn("h-16 w-20", className)}>
      <path
        d="M6 10c22 46 56 64 100 56"
        fill="none"
        stroke="currentColor"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <path
        d="M88 48c8 6 14 12 18 18-8 3-16 6-24 7"
        fill="none"
        stroke="currentColor"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Squiggle({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 24" aria-hidden className={cn("h-6 w-40", className)}>
      <path
        d="M2 12c12-12 24 12 36 0s24 12 36 0 24 12 36 0 24 12 36 0 24 12 36 0"
        fill="none"
        stroke="currentColor"
        strokeWidth="4"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function Burst({
  children,
  className,
  tone = "lime",
  rotate = -6,
}: {
  children: React.ReactNode;
  className?: string;
  tone?: "lime" | "paper";
  rotate?: number;
}) {
  return (
    <div
      className={cn("relative grid place-items-center", className)}
      style={{ transform: `rotate(${rotate}deg)` }}
    >
      <svg viewBox="0 0 200 200" aria-hidden className="absolute inset-0 h-full w-full">
        <path
          d="M100 4l14 24 24-14 4 28 28-4-6 27 27 6-14 24 22 18-22 18 14 24-27 6 6 27-28-4-4 28-24-14-14 24-14-24-24 14-4-28-28 4 6-27-27-6 14-24L4 100l22-18L12 58l27-6-6-27 28 4 4-28 24 14L100 4Z"
          fill={tone === "lime" ? "#D7FF3E" : "#F2EDE4"}
        />
      </svg>
      <span className="relative z-10 px-8 text-center text-ink">{children}</span>
    </div>
  );
}

export function Tape({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "block h-6 w-24 -rotate-3 border border-ink/10 bg-[#efe1a8]/85 shadow-sm backdrop-blur-sm",
        className,
      )}
    />
  );
}
