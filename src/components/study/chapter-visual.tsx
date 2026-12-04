import { cn } from "@/lib/utils";
import type { ChapterVisual as ChapterVisualName } from "@/lib/study-library";

type Props = {
  visual: ChapterVisualName;
  className?: string;
  size?: number;
};

export function ChapterVisual({ visual, className, size = 96 }: Props) {
  const props = {
    width: size,
    height: Math.round(size * 0.62),
    viewBox: "0 0 120 76",
    fill: "none",
    "aria-hidden": true,
    className: cn("overflow-visible", className),
  };

  if (visual === "circuit") {
    return (
      <svg {...props}>
        <path d="M8 38h18l8-8 8 16 8-16 8 16 8-8h26" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M104 38h8v20H8V38" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" opacity="0.45" />
        <path d="M42 58v8M58 58v8" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
        <circle cx="42" cy="38" r="2.8" fill="currentColor" />
        <circle cx="60" cy="38" r="2.8" fill="currentColor" opacity="0.45" />
      </svg>
    );
  }

  if (visual === "prism") {
    return (
      <svg {...props}>
        <path d="M46 16 88 62H10L46 16Z" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" />
        <path d="M4 44h34" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
        <path d="m48 44 22-14M48 44l26-2M48 44l22 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" opacity="0.8" />
        <path d="M76 30h14M78 38h16M74 50h18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" opacity="0.5" />
      </svg>
    );
  }

  if (visual === "flask") {
    return (
      <svg {...props}>
        <path d="M46 10h28M52 10v18L26 62h68L68 28V10" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M38 47h44" stroke="currentColor" strokeWidth="2" strokeLinecap="round" opacity="0.5" />
        <circle cx="48" cy="56" r="4" stroke="currentColor" strokeWidth="1.8" />
        <circle cx="64" cy="52" r="3" stroke="currentColor" strokeWidth="1.8" opacity="0.7" />
        <circle cx="72" cy="58" r="2" fill="currentColor" opacity="0.6" />
      </svg>
    );
  }

  if (visual === "parabola") {
    return (
      <svg {...props}>
        <path d="M16 8v56h88" stroke="currentColor" strokeWidth="2" strokeLinecap="round" opacity="0.4" />
        <path d="M58 8v56M12 46h92" stroke="currentColor" strokeWidth="1.4" strokeDasharray="4 5" opacity="0.35" />
        <path d="M24 60c20-46 48-46 72 0" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
        <circle cx="60" cy="42" r="3" fill="currentColor" />
      </svg>
    );
  }

  if (visual === "triangle") {
    return (
      <svg {...props}>
        <path d="M18 62 60 12l42 50H18Z" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" />
        <path d="M60 12v50" stroke="currentColor" strokeWidth="1.5" strokeDasharray="3 4" opacity="0.4" />
        <path d="M50 55a14 14 0 0 0 20 0" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" opacity="0.6" />
        <path d="M88 62v-10m0 10h-10" stroke="currentColor" strokeWidth="1.6" opacity="0.55" />
      </svg>
    );
  }

  if (visual === "orbit") {
    return (
      <svg {...props}>
        <ellipse cx="60" cy="38" rx="46" ry="18" stroke="currentColor" strokeWidth="2" opacity="0.55" />
        <ellipse cx="60" cy="38" rx="28" ry="30" stroke="currentColor" strokeWidth="2" opacity="0.4" transform="rotate(24 60 38)" />
        <circle cx="60" cy="38" r="9" stroke="currentColor" strokeWidth="2.2" />
        <circle cx="106" cy="38" r="3" fill="currentColor" />
        <circle cx="43" cy="14" r="2.5" fill="currentColor" opacity="0.55" />
      </svg>
    );
  }

  if (visual === "axes") {
    return (
      <svg {...props}>
        <path d="M20 62V8M20 62h88" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <path d="M34 56 92 12" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M80 16l12-4-4 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M56 40h10v10H56z" stroke="currentColor" strokeWidth="1.6" strokeDasharray="3 4" opacity="0.45" />
        <circle cx="56" cy="40" r="2.5" fill="currentColor" />
      </svg>
    );
  }

  if (visual === "dna") {
    return (
      <svg {...props}>
        <path d="M34 8c0 22 52 24 52 60M86 8c0 22-52 24-52 60" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M42 20h36M36 34h48M36 44h48M42 58h36" stroke="currentColor" strokeWidth="2" strokeLinecap="round" opacity="0.55" />
        <circle cx="60" cy="27" r="2.2" fill="currentColor" opacity="0.7" />
        <circle cx="60" cy="51" r="2.2" fill="currentColor" opacity="0.5" />
      </svg>
    );
  }

  if (visual === "cell") {
    return (
      <svg {...props}>
        <circle cx="60" cy="38" r="29" stroke="currentColor" strokeWidth="2.4" />
        <circle cx="60" cy="38" r="10" stroke="currentColor" strokeWidth="2" opacity="0.8" />
        <circle cx="60" cy="38" r="3" fill="currentColor" />
        <path d="M38 24c7-5 15-4 20 2M77 49c5 2 9 6 10 11" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" opacity="0.45" />
        <circle cx="82" cy="24" r="3" stroke="currentColor" strokeWidth="1.6" opacity="0.65" />
      </svg>
    );
  }

  if (visual === "map") {
    return (
      <svg {...props}>
        <path d="m12 20 26-8 22 8 26-8 22 8v44l-22 8-26-8-22 8-26-8V20Z" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" />
        <path d="M38 12v52M60 20v52M86 12v52" stroke="currentColor" strokeWidth="1.5" opacity="0.35" />
        <path d="M70 22c7 0 12 5 12 12 0 9-12 22-12 22S58 43 58 34c0-7 5-12 12-12Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
        <circle cx="70" cy="34" r="3.5" fill="currentColor" />
      </svg>
    );
  }

  if (visual === "dice") {
    return (
      <svg {...props}>
        <rect x="24" y="14" width="54" height="54" rx="12" stroke="currentColor" strokeWidth="2.4" transform="rotate(-8 51 41)" />
        <circle cx="41" cy="32" r="3" fill="currentColor" />
        <circle cx="61" cy="32" r="3" fill="currentColor" opacity="0.55" />
        <circle cx="50" cy="48" r="3" fill="currentColor" />
        <circle cx="70" cy="48" r="3" fill="currentColor" opacity="0.55" />
        <path d="M92 20v40M86 26l6-6 6 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" opacity="0.4" />
      </svg>
    );
  }

  return (
    <svg {...props}>
      <path d="M12 22h38c6 0 10 4 10 10v38H22c-6 0-10-4-10-10V22Z" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" />
      <path d="M108 22H70c-6 0-10 4-10 10v38h38c6 0 10-4 10-10V22Z" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" />
      <path d="M28 36h18M28 46h18M28 56h12M74 36h18M74 46h18M74 56h12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" opacity="0.5" />
      <path d="M60 28v44" stroke="currentColor" strokeWidth="2" opacity="0.35" />
    </svg>
  );
}
