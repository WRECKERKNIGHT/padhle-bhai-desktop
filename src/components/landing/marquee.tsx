import { Spark } from "@/components/brand/stickers";

const items = [
  "JEE MAIN",
  "NEET UG",
  "CBSE 12",
  "CUET",
  "BITSAT",
  "JEE ADVANCED",
  "NDA",
  "OLYMPIADS",
  "STATE CETs",
  "CBSE 10",
];

export function Marquee() {
  return (
    <div className="relative overflow-hidden border-y border-ink/20 bg-lime py-3.5 text-ink">
      <div className="flex w-max animate-marquee items-center gap-6 whitespace-nowrap">
        {[0, 1].map((copy) => (
          <div key={copy} className="flex items-center gap-6" aria-hidden={copy === 1}>
            {items.map((item) => (
              <span key={`${copy}-${item}`} className="flex items-center gap-6">
                <span className="font-mono text-xs font-semibold tracking-[0.16em]">{item}</span>
                <Spark className="h-3.5 w-3.5 opacity-70" />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
