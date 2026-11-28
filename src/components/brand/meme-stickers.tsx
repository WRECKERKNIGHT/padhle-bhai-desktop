import { cn } from "@/lib/utils";
import { stickerDefs, type StickerId } from "@/lib/stickers";
import type { MemeArt } from "@/lib/memes";

const ink = "#0B0B0C";
const paper = "#F2EDE4";
const lime = "#D7FF3E";

export type StickerArtId = MemeArt | (typeof stickerDefs)[number]["art"];

function Art({ art }: { art: StickerArtId }) {
  const common = { fill: "none", stroke: ink, strokeWidth: 6, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

  switch (art) {
    case "book":
      return (
        <g>
          <path d="M24 104c18-10 38-10 56 0 18-10 38-10 56 0v34c-18-9-38-9-56 0-18-9-38-9-56 0Z" {...common} fill={paper} />
          <path d="M80 104v34" {...common} strokeWidth={4} />
          <path d="M58 88c0-18 10-30 22-30s22 12 22 30c0 9-10 16-22 16s-22-7-22-16Z" {...common} fill={lime} />
          <path d="M67 84h10M83 84h10" {...common} strokeWidth={5} />
          <path d="M92 52h9l-9 9h9M106 36h7l-7 7h7" {...common} strokeWidth={3.5} />
        </g>
      );
    case "chai":
      return (
        <g>
          <path d="M46 86h58v34c0 10-9 18-19 18H65c-10 0-19-8-19-18Z" {...common} fill={paper} />
          <path d="M104 94h9c8 0 13 6 13 13s-5 13-13 13h-9" {...common} fill={lime} />
          <path d="M58 74c-6-7 6-11 0-18M78 74c-6-7 6-11 0-18M98 74c-6-7 6-11 0-18" {...common} strokeWidth={4} />
        </g>
      );
    case "phone":
      return (
        <g>
          <rect x="52" y="34" width="56" height="96" rx="12" fill={ink} stroke={ink} strokeWidth={6} />
          <rect x="60" y="48" width="40" height="58" rx="4" fill={paper} />
          <circle cx="80" cy="118" r="4" fill={lime} />
          <path d="M38 52 122 112" stroke={lime} strokeWidth={8} strokeLinecap="round" />
        </g>
      );
    case "brain":
      return (
        <g>
          <path d="M80 38c-18 0-30 12-30 26-12 2-20 11-20 22 0 12 9 21 21 22 3 11 13 18 29 18s26-7 29-18c12-1 21-10 21-22 0-11-8-20-20-22 0-14-12-26-30-26Z" {...common} fill={paper} />
          <path d="M80 42v80M60 62c8 0 12 6 12 14M100 62c-8 0-12 6-12 14M54 98c8-2 14 2 16 9M106 98c-8-2-14 2-16 9" {...common} strokeWidth={4} />
          <path d="M92 24c8-8 18-10 24-8-2 8-8 15-18 17" {...common} fill={lime} strokeWidth={4} />
        </g>
      );
    case "flame":
      return (
        <g>
          <path d="M82 28c6 24-18 30-18 48 0 8 6 14 14 14 10 0 16-8 16-18 10 8 16 20 16 32 0 18-14 32-32 32S46 122 46 104c0-24 20-34 24-52 10 8 14 16 12 26 10-12 10-30 0-50Z" {...common} fill={lime} />
          <path d="M84 100c-8 0-14 6-14 14 0 8 6 14 14 14s14-6 14-14c0-8-6-14-14-14Z" fill={paper} stroke={ink} strokeWidth={4} />
        </g>
      );
    case "trophy":
      return (
        <g>
          <path d="M56 42h48v26c0 18-11 30-24 30S56 86 56 68Z" {...common} fill={lime} />
          <path d="M56 50H40c0 18 8 26 20 26M104 50h16c0 18-8 26-20 26" {...common} />
          <path d="M80 98v16M62 126h36M68 114h24v12H68Z" {...common} fill={paper} strokeWidth={5} />
          <path d="M72 62l4 8 8 1-6 6 2 8-8-4-8 4 2-8-6-6 8-1Z" fill={paper} stroke={ink} strokeWidth={3} />
        </g>
      );
    case "broom":
      return (
        <g>
          <path d="M104 30 62 98" {...common} strokeWidth={8} />
          <path d="M58 92c-14 6-22 20-24 38 18 0 34-8 44-22Z" {...common} fill={lime} />
          <path d="M58 100c-6 6-10 14-12 22M70 96c-4 8-6 16-6 24M82 92c-2 8-2 16 0 22" {...common} strokeWidth={4} />
        </g>
      );
    case "wrench":
      return (
        <g>
          <path d="M106 38c-12-6-26-2-32 10-5 11-1 24 8 31L42 119c-6 6-6 15 0 20s14 5 20-1l35-45c12 4 25-1 30-12 6-12 2-26-9-33l-10 10 2 14-12 12-14-2-10 10c-4-3-6-9-4-14 3-6 9-9 16-8l10-10Z" {...common} fill={paper} strokeWidth={5} />
        </g>
      );
    case "clock":
      return (
        <g>
          <circle cx="80" cy="82" r="44" {...common} fill={paper} />
          <path d="M80 54v30l20 14" {...common} strokeWidth={6} />
          <path d="M66 26h28M72 26v12l16 16-16 16v12M88 26v12L72 54" {...common} strokeWidth={4} />
          <circle cx="80" cy="82" r="4" fill={ink} />
        </g>
      );
    case "squad":
      return (
        <g>
          {[
            { x: 48, y: 66, fill: lime },
            { x: 82, y: 56, fill: paper },
            { x: 62, y: 98, fill: paper },
            { x: 96, y: 92, fill: lime },
          ].map((item, index) => (
            <g key={index}>
              <circle cx={item.x} cy={item.y} r="18" {...common} fill={item.fill} strokeWidth={5} />
              <circle cx={item.x - 6} cy={item.y - 2} r="2.4" fill={ink} />
              <circle cx={item.x + 6} cy={item.y - 2} r="2.4" fill={ink} />
              <path d={`M${item.x - 7} ${item.y + 7}q7 6 14 0`} {...common} strokeWidth={3.5} />
            </g>
          ))}
        </g>
      );
    case "moon":
      return (
        <g>
          <path d="M98 34c-26 4-42 28-36 52 5 22 27 36 49 30-16-6-25-22-22-39 3-18 17-31 35-32-8-7-17-11-26-11Z" {...common} fill={lime} />
          <path d="M112 42h10l-10 10h10M126 66h7l-7 7h7" {...common} strokeWidth={3.5} />
        </g>
      );
    case "hundred":
      return (
        <g>
          <path d="M42 74h10v40H42ZM62 74h20v8H70v10h10v8H70v14h12" fill="none" stroke={ink} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="108" cy="94" r="22" {...common} fill={lime} />
          <circle cx="101" cy="90" r="2.5" fill={ink} />
          <circle cx="115" cy="90" r="2.5" fill={ink} />
          <path d="M101 102q7 6 14 0" {...common} strokeWidth={3.5} />
        </g>
      );
    default:
      return (
        <g>
          <circle cx="80" cy="82" r="42" {...common} fill={lime} />
          <path d="M62 78q8-10 16 0M82 78q8-10 16 0M64 98q16 12 32 0" {...common} strokeWidth={5} />
        </g>
      );
  }
}

export function MemeSticker({
  art,
  className,
  rotate = -3,
  tone = "paper",
}: {
  art: StickerArtId;
  className?: string;
  rotate?: number;
  tone?: "paper" | "lime";
}) {
  return (
    <span
      aria-hidden
      className={cn(
        "inline-grid h-24 w-24 place-items-center rounded-[1.4rem] border-[3px] border-ink shadow-[5px_5px_0_0_#0B0B0C]",
        tone === "lime" ? "bg-lime" : "bg-paper",
        className,
      )}
      style={{ transform: `rotate(${rotate}deg)` }}
    >
      <svg viewBox="0 0 160 160" className="h-full w-full">
        <Art art={art} />
      </svg>
    </span>
  );
}

export function StickerShelf({ earned }: { earned: readonly StickerId[] }) {
  const earnedSet = new Set(earned);
  return (
    <section className="ink-card p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="mono-label text-paper/35">Sticker shelf</p>
          <h2 className="display mt-1 text-xl">Earned, not bought.</h2>
        </div>
        <span className="rounded-full border border-line px-3 py-1 text-[11px] text-paper/50">
          {earnedSet.size}/{stickerDefs.length}
        </span>
      </div>
      <ul className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-5">
        {stickerDefs.map((sticker) => {
          const unlocked = earnedSet.has(sticker.id);
          return (
            <li
              key={sticker.id}
              title={`${sticker.label} — ${sticker.note}`}
              className={cn(
                "flex flex-col items-center gap-1.5 rounded-2xl border p-2 text-center",
                unlocked ? "border-lime/40 bg-lime/5" : "border-line bg-ink/40 opacity-45",
              )}
            >
              <MemeSticker art={sticker.art} rotate={unlocked ? -3 : 3} className="h-12 w-12 rounded-xl shadow-none" />
              <span className="text-[9px] font-medium leading-tight text-paper/60">{sticker.label}</span>
            </li>
          );
        })}
      </ul>
      <p className="mt-3 text-[11px] text-paper/30">Hover a sticker for how to earn it. Nothing is for sale.</p>
    </section>
  );
}

export function MemeTag({ children, rotate = -2 }: { children: React.ReactNode; rotate?: number }) {
  return (
    <span
      className="inline-block rounded-md border-2 border-ink bg-lime px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-ink shadow-[3px_3px_0_0_#0B0B0C]"
      style={{ transform: `rotate(${rotate}deg)` }}
    >
      {children}
    </span>
  );
}
