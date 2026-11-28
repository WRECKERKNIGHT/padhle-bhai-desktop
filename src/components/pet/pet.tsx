"use client";

import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";
import type { PetAccessory, PetColor, PetKind, PetMood } from "@/lib/types";

export const petPalettes: Record<PetColor, { body: string; shade: string; label: string }> = {
  lime: { body: "#D7FF3E", shade: "#B4DC1F", label: "Acid lime" },
  tangerine: { body: "#FF7A45", shade: "#EE5A22", label: "Tangerine" },
  butter: { body: "#FFD84D", shade: "#EDC124", label: "Butter" },
};

export const petKinds: { id: PetKind; label: string; line: string }[] = [
  { id: "blob", label: "Blob", line: "Classic bhai. Round, judgy, loyal." },
  { id: "bot", label: "Study bot", line: "A tiny machine that tracks your syllabus." },
  { id: "ghost", label: "Ghost", line: "Haunts unfinished chapters. Politely." },
  { id: "sprout", label: "Sprout", line: "Grows a leaf every time you revise." },
  { id: "comet", label: "Comet", line: "Fast, dramatic, slightly sleep-deprived." },
  { id: "star", label: "Star", line: "Made of ambition and old mock-test trauma." },
];

export const petAccessories: { id: PetAccessory; label: string; line: string }[] = [
  { id: "auto", label: "Auto", line: "Unlocks looks from your real activity." },
  { id: "none", label: "None", line: "Just the face. Brave." },
  { id: "shades", label: "Sunglasses", line: "A manual flex. The pet knows it looks good." },
  { id: "headphones", label: "Headphones", line: "Auto-unlocks after 50 focus minutes today." },
  { id: "crown", label: "Crown", line: "Auto-unlocks after finishing 75% of today's plan." },
  { id: "halo", label: "Halo", line: "Auto-unlocks on a 7-day streak." },
  { id: "party", label: "Party hat", line: "Auto-unlocks when your pet hits hype mood." },
  { id: "aura", label: "Study aura", line: "Auto-unlocks after 20 focus minutes today." },
];

const ink = "#0B0B0C";
const paper = "#F2EDE4";

type PetProps = {
  mood?: PetMood;
  color?: PetColor;
  kind?: PetKind;
  accessory?: PetAccessory;
  name?: string;
  size?: number;
  className?: string;
  float?: boolean;
};

function Body({ kind, body, shade }: { kind: PetKind; body: string; shade: string }) {
  if (kind === "bot") {
    return (
      <>
        <rect x="54" y="58" width="92" height="102" rx="28" fill={body} stroke={ink} strokeWidth="6" />
        <rect x="66" y="78" width="68" height="52" rx="16" fill={paper} opacity="0.16" />
        <circle cx="49" cy="102" r="5" fill={shade} stroke={ink} strokeWidth="3" />
        <circle cx="151" cy="102" r="5" fill={shade} stroke={ink} strokeWidth="3" />
      </>
    );
  }
  if (kind === "ghost") {
    return (
      <path
        d="M52 146V92c0-31 21-52 48-52s48 21 48 52v54l-12-8-12 8-12-8-12 8-12-8-12 8-12-8-12 8Z"
        fill={body}
        stroke={ink}
        strokeWidth="6"
        strokeLinejoin="round"
      />
    );
  }
  if (kind === "sprout") {
    return (
      <>
        <circle cx="100" cy="116" r="56" fill={body} stroke={ink} strokeWidth="6" />
        <path d="M100 60V38" stroke={ink} strokeWidth="5" strokeLinecap="round" />
        <path d="M100 42c-18 0-28-12-26-26 16-1 27 10 26 26Z" fill={shade} stroke={ink} strokeWidth="4" strokeLinejoin="round" />
        <path d="M100 44c15-3 24-15 21-27-14 1-22 12-21 27Z" fill={body} stroke={ink} strokeWidth="4" strokeLinejoin="round" />
      </>
    );
  }
  if (kind === "comet") {
    return (
      <>
        <path d="M62 96 20 64l24 42-28 2 42 20" fill={shade} stroke={ink} strokeWidth="5" strokeLinejoin="round" />
        <ellipse cx="106" cy="116" rx="50" ry="56" fill={body} stroke={ink} strokeWidth="6" />
      </>
    );
  }
  if (kind === "star") {
    return (
      <path
        d="M100 42l17 38 42 4-31 27 10 41-38-21-38 21 10-41-31-27 42-4Z"
        fill={body}
        stroke={ink}
        strokeWidth="6"
        strokeLinejoin="round"
      />
    );
  }
  return (
    <path
      d="M100 44c30 0 52 18 56 46 3 22-5 42-10 58-5 16-22 28-46 28s-41-12-46-28c-5-16-13-36-10-58 4-28 26-46 56-46Z"
      fill={body}
      stroke={ink}
      strokeWidth="6"
      strokeLinejoin="round"
    />
  );
}

function Eyes({ mood, reduce }: { mood: PetMood; reduce: boolean }) {
  if (mood === "happy" || mood === "hype" || mood === "proud") {
    return (
      <g fill="none" stroke={ink} strokeWidth="6" strokeLinecap="round">
        <path d="M71 99q9-12 18 0" />
        <path d="M111 99q9-12 18 0" />
      </g>
    );
  }
  if (mood === "sleepy" || mood === "glazed") {
    return (
      <g fill="none" stroke={ink} strokeWidth="6" strokeLinecap="round">
        <path d="M71 98q9 5 18 0" />
        <path d="M111 98q9 5 18 0" />
        {mood === "glazed" ? (
          <>
            <circle cx="80" cy="103" r="3.2" fill={ink} stroke="none" />
            <circle cx="120" cy="103" r="3.2" fill={ink} stroke="none" />
          </>
        ) : null}
      </g>
    );
  }
  if (mood === "focus") {
    return (
      <g fill="none" stroke={ink} strokeWidth="6" strokeLinecap="round">
        <path d="M71 84l17 5" />
        <path d="M129 84l-17 5" />
        <path d="M71 98h17" />
        <path d="M112 98h17" />
      </g>
    );
  }
  if (mood === "sad" || mood === "shy") {
    return (
      <>
        <g fill="none" stroke={ink} strokeWidth="6" strokeLinecap="round">
          <path d="M71 86l17 6" />
          <path d="M129 86l-17 6" />
        </g>
        <ellipse cx="80" cy="101" rx="6" ry="7" fill={ink} />
        <ellipse cx="120" cy="101" rx="6" ry="7" fill={ink} />
      </>
    );
  }
  if (mood === "ko") {
    return (
      <g fill="none" stroke={ink} strokeWidth="6" strokeLinecap="round">
        <path d="M72 88l16 16M88 88 72 104" />
        <path d="M112 88l16 16M128 88l-16 16" />
      </g>
    );
  }
  if (mood === "love") {
    return (
      <g fill={ink}>
        <path d="M80 89c-7-8-18-3-14 7 2 5 9 9 14 12 5-3 12-7 14-12 4-10-7-15-14-7Z" />
        <path d="M120 89c-7-8-18-3-14 7 2 5 9 9 14 12 5-3 12-7 14-12 4-10-7-15-14-7Z" />
      </g>
    );
  }
  if (mood === "stunned" || mood === "mindblown") {
    return (
      <>
        <circle cx="80" cy="97" r={mood === "mindblown" ? 13 : 11} fill={paper} stroke={ink} strokeWidth="5" />
        <circle cx="120" cy="97" r={mood === "mindblown" ? 13 : 11} fill={paper} stroke={ink} strokeWidth="5" />
        <circle cx="80" cy="97" r={mood === "mindblown" ? 2.4 : 4} fill={ink} />
        <circle cx="120" cy="97" r={mood === "mindblown" ? 2.4 : 4} fill={ink} />
      </>
    );
  }
  if (mood === "dizzy") {
    return (
      <g fill="none" stroke={ink} strokeWidth="4.5" strokeLinecap="round">
        <path d="M72 97c3-7 12-6 14 1 2 6-5 11-11 8-5-2-5-8 0-11 4-2 8 0 8 5" />
        <path d="M112 97c3-7 12-6 14 1 2 6-5 11-11 8-5-2-5-8 0-11 4-2 8 0 8 5" />
      </g>
    );
  }
  if (mood === "cool") {
    return (
      <g fill="none" stroke={ink} strokeWidth="5" strokeLinecap="round">
        <path d="M73 98h14" />
        <path d="M113 98h14" />
      </g>
    );
  }
  return (
    <motion.g
      animate={reduce ? undefined : reduceSafeBlink()}
      transition={{ duration: 6.5, times: [0, 0.72, 0.9, 0.94, 0.97, 1], repeat: Infinity, repeatDelay: 1.4 }}
      style={{ transformOrigin: "100px 96px" }}
    >
      <ellipse cx="80" cy="96" rx="7" ry="9" fill={ink} />
      <ellipse cx="120" cy="96" rx="7" ry="9" fill={ink} />
      <circle cx="82" cy="93" r="2.2" fill={paper} />
      <circle cx="122" cy="93" r="2.2" fill={paper} />
    </motion.g>
  );
}

function reduceSafeBlink() {
  return { scaleY: [1, 1, 1, 0.1, 1, 1] };
}

function Mouth({ mood, shade }: { mood: PetMood; shade: string }) {
  if (mood === "hype") {
    return (
      <>
        <path d="M81 116q19 30 38 0Z" fill={ink} stroke={ink} strokeWidth="5" strokeLinejoin="round" />
        <ellipse cx="100" cy="130" rx="10" ry="5" fill={shade} />
      </>
    );
  }
  if (mood === "happy" || mood === "proud") {
    return <path d="M84 117q16 18 32 0" fill="none" stroke={ink} strokeWidth="6" strokeLinecap="round" />;
  }
  if (mood === "sleepy" || mood === "stunned") {
    return <ellipse cx="100" cy="123" rx="7" ry="9" fill={ink} />;
  }
  if (mood === "mindblown") {
    return (
      <>
        <ellipse cx="100" cy="126" rx="13" ry="16" fill={ink} />
        <ellipse cx="100" cy="132" rx="7" ry="6" fill={shade} />
      </>
    );
  }
  if (mood === "focus" || mood === "glazed" || mood === "cool") {
    return <path d="M90 124h20" stroke={ink} strokeWidth="6" strokeLinecap="round" />;
  }
  if (mood === "sad") {
    return <path d="M87 129q13-11 26 0" fill="none" stroke={ink} strokeWidth="6" strokeLinecap="round" />;
  }
  if (mood === "shy") {
    return <path d="M90 124q5-5 10 0t10 0" fill="none" stroke={ink} strokeWidth="5" strokeLinecap="round" />;
  }
  if (mood === "ko" || mood === "dizzy") {
    return <path d="M88 125q6-6 12 0t12 0" fill="none" stroke={ink} strokeWidth="5" strokeLinecap="round" />;
  }
  if (mood === "love") {
    return <path d="M86 119q14 18 28 0" fill="none" stroke={ink} strokeWidth="6" strokeLinecap="round" />;
  }
  return <path d="M89 121q11 8 22 0" fill="none" stroke={ink} strokeWidth="6" strokeLinecap="round" />;
}

function Accessory({ accessory }: { accessory: Exclude<PetAccessory, "auto"> }) {
  if (accessory === "shades") {
    return (
      <g>
        <path d="M64 90h30l-3 16q-3 8-11 8t-11-8Z" fill={ink} />
        <path d="M106 90h30l-5 16q-3 8-11 8t-11-8Z" fill={ink} />
        <path d="M94 94h12" stroke={ink} strokeWidth="5" />
        <path d="M67 93h8" stroke={paper} strokeWidth="2.5" opacity="0.5" />
        <path d="M109 93h8" stroke={paper} strokeWidth="2.5" opacity="0.5" />
      </g>
    );
  }
  if (accessory === "crown") {
    return (
      <g>
        <path d="M70 44l8-22 12 12 10-20 10 20 12-12 8 22Z" fill="#FFD84D" stroke={ink} strokeWidth="4" strokeLinejoin="round" />
        <circle cx="100" cy="26" r="3" fill={ink} />
      </g>
    );
  }
  if (accessory === "headphones") {
    return (
      <g fill="none" stroke={ink} strokeWidth="5" strokeLinecap="round">
        <path d="M57 100c-2-34 16-56 43-56s45 22 43 56" />
        <rect x="47" y="94" width="17" height="30" rx="8" fill="#F2EDE4" />
        <rect x="136" y="94" width="17" height="30" rx="8" fill="#F2EDE4" />
      </g>
    );
  }
  if (accessory === "party") {
    return (
      <g>
        <path d="M108 48 88 24l31 7Z" fill="#FF7A45" stroke={ink} strokeWidth="4" strokeLinejoin="round" />
        <circle cx="88" cy="24" r="4" fill="#D7FF3E" stroke={ink} strokeWidth="2" />
      </g>
    );
  }
  if (accessory === "halo") {
    return <ellipse cx="100" cy="26" rx="28" ry="8" fill="none" stroke="#FFD84D" strokeWidth="5" />;
  }
  if (accessory === "aura") {
    return (
      <g fill="none" stroke="#D7FF3E" strokeWidth="3" opacity="0.65">
        <ellipse cx="100" cy="110" rx="78" ry="82" />
        <ellipse cx="100" cy="110" rx="92" ry="96" opacity="0.35" />
        <path d="M34 48l4 10 10 4-10 4-4 10-4-10-10-4 10-4Z" fill="#D7FF3E" stroke="none" />
        <path d="M166 64l3 7 7 3-7 3-3 7-3-7-7-3 7-3Z" fill="#D7FF3E" stroke="none" />
      </g>
    );
  }
  return null;
}

export function Pet({
  mood = "idle",
  color = "lime",
  kind = "blob",
  accessory = "auto",
  name = "Bhai",
  size = 220,
  className,
  float = true,
}: PetProps) {
  const reduce = useReducedMotion();
  const palette = petPalettes[color];
  const autoAccessory: Exclude<PetAccessory, "auto"> =
    mood === "cool"
      ? "shades"
      : mood === "proud"
        ? "crown"
        : mood === "hype"
          ? "party"
          : mood === "mindblown"
            ? "aura"
            : "none";
  const resolvedAccessory = accessory === "auto" ? autoAccessory : accessory;
  const noLegs = kind === "ghost";
  const animation =
    !float || reduce
      ? undefined
      : mood === "ko"
        ? { rotate: [0, -5, 5, 0] }
        : mood === "shy"
          ? { rotate: [-3, 3, -3] }
          : mood === "dizzy"
            ? { rotate: [0, 3, -3, 0] }
            : mood === "stunned" || mood === "mindblown"
              ? { scale: [1, 1.05, 1] }
              : mood === "happy" || mood === "hype" || mood === "proud" || mood === "love"
                ? { y: [0, -10, 0] }
                : { y: [0, -7, 0], rotate: [-1, 1, -1] };

  return (
    <motion.div
      className={cn("relative select-none", className)}
      style={{ width: size }}
      animate={animation}
      transition={{ duration: mood === "ko" ? 0.8 : 5.5, repeat: Infinity, ease: "easeInOut" }}
    >
      <svg
        viewBox="0 0 200 200"
        className="h-auto w-full overflow-visible"
        role="img"
        aria-label={`${name}, a ${kind} pet, looking ${mood}`}
      >
        <ellipse cx="100" cy="184" rx="52" ry="7" fill={ink} opacity="0.2" />

        {!noLegs ? (
          <>
            <ellipse cx="76" cy="168" rx="18" ry="9" fill={palette.shade} stroke={ink} strokeWidth="6" />
            <ellipse cx="124" cy="168" rx="18" ry="9" fill={palette.shade} stroke={ink} strokeWidth="6" />
          </>
        ) : null}

        <Body kind={kind} body={palette.body} shade={palette.shade} />

        {kind === "blob" ? (
          <>
            <path d="M100 46V28" stroke={ink} strokeWidth="6" strokeLinecap="round" />
            <path d="M100 32c-10-2-16-10-14-18 9 0 16 6 14 18Z" fill={palette.body} stroke={ink} strokeWidth="4" strokeLinejoin="round" />
            <path d="M100 34c10-3 17-11 15-19-9 0-16 7-15 19Z" fill={palette.shade} stroke={ink} strokeWidth="4" strokeLinejoin="round" />
          </>
        ) : null}
        {kind === "bot" ? (
          <>
            <path d="M100 58V40" stroke={ink} strokeWidth="5" strokeLinecap="round" />
            <circle cx="100" cy="36" r="6" fill={palette.shade} stroke={ink} strokeWidth="3" />
          </>
        ) : null}

        <ellipse cx="78" cy="68" rx="15" ry="8" fill={paper} opacity="0.42" transform="rotate(-28 78 68)" />

        <g key={`arms-${mood}`}>
          {mood === "hype" || mood === "love" ? (
            <>
              <path d="M50 112c-15-4-24-17-20-31" fill="none" stroke={ink} strokeWidth="7" strokeLinecap="round" />
              <path d="M150 112c15-4 24-17 20-31" fill="none" stroke={ink} strokeWidth="7" strokeLinecap="round" />
            </>
          ) : mood === "sad" || mood === "shy" ? (
            <>
              <path d="M50 118c-8 6-11 14-8 22" fill="none" stroke={ink} strokeWidth="7" strokeLinecap="round" />
              <path d="M150 118c8 6 11 14 8 22" fill="none" stroke={ink} strokeWidth="7" strokeLinecap="round" />
            </>
          ) : (
            <>
              <path d="M50 116c-13 3-20 12-17 22" fill="none" stroke={ink} strokeWidth="7" strokeLinecap="round" />
              <path d="M150 116c13 3 20 12 17 22" fill="none" stroke={ink} strokeWidth="7" strokeLinecap="round" />
            </>
          )}
        </g>

        <ellipse cx="68" cy="114" rx="8" ry="5" fill={ink} opacity="0.08" />
        <ellipse cx="132" cy="114" rx="8" ry="5" fill={ink} opacity="0.08" />

        {mood === "shy" || mood === "love" || mood === "proud" ? (
          <g fill="#FF7A45" opacity="0.55">
            <ellipse cx="66" cy="112" rx="9" ry="5" />
            <ellipse cx="134" cy="112" rx="9" ry="5" />
          </g>
        ) : null}

        <Eyes mood={mood} reduce={Boolean(reduce)} />

        {mood === "stunned" || mood === "glazed" ? (
          <path d="M157 78c7 8 8 14 2 18-6 3-11-1-11-7 0-4 4-8 9-11Z" fill="#7DD3FC" stroke={ink} strokeWidth="3" />
        ) : null}

        {mood === "mindblown" ? (
          <g stroke={ink} strokeWidth="3" strokeLinecap="round">
            <path d="M56 70l-8-8M62 82l-11 2M144 70l8-8M138 82l11 2" />
          </g>
        ) : null}

        {mood === "hype" ? (
          <g stroke={ink} strokeWidth="3.5" strokeLinecap="round">
            <path d="M64 74l-6-6M68 82l-8 1M136 74l6-6M132 82l8 1" />
          </g>
        ) : null}

        <Mouth mood={mood} shade={palette.shade} />

        {resolvedAccessory !== "none" ? <Accessory accessory={resolvedAccessory} /> : null}

        {mood === "sleepy" ? (
          <g fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
            <path d="M148 58h9l-9 9h9" />
            <path d="M164 40h7l-7 7h7" />
          </g>
        ) : null}

        {mood === "dizzy" ? (
          <g fill="none" stroke={ink} strokeWidth="2.5" strokeLinecap="round">
            <path d="M150 58c8 0 8 10 0 10s-8-10 0-10" />
            <path d="M163 42c6 0 6 8 0 8s-6-8 0-8" />
          </g>
        ) : null}
      </svg>
    </motion.div>
  );
}
