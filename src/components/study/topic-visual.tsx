import type { ReactNode } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { bookSlug } from "@/lib/study-book";
import imageManifest from "@/data/study-images.json";

type SourceImage = {
  src: string;
  alt: string;
  title: string;
  author: string;
  license: string;
  licenseUrl: string;
  source: string;
  width: number;
  height: number;
};

const sources = imageManifest as Record<string, Record<string, SourceImage>>;

const ink = "var(--color-ink)";
const paper = "#fffdf6";
const lime = "var(--color-lime)";
const tangerine = "var(--color-tangerine)";
const butter = "var(--color-butter)";
const berry = "var(--color-berry)";
const sky = "var(--color-sky)";
const mint = "var(--color-mint)";
const coral = "var(--color-coral)";

const tones = [lime, tangerine, butter, berry, sky, mint, coral];

function Arrow({
  x1,
  y1,
  x2,
  y2,
  color = ink,
  width = 2,
  dashed = false,
}: {
  x1: number | string;
  y1: number | string;
  x2: number | string;
  y2: number | string;
  color?: string;
  width?: number;
  dashed?: boolean;
}) {
  const angle = (Math.atan2(Number(y2) - Number(y1), Number(x2) - Number(x1)) * 180) / Math.PI;
  return (
    <g>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={width} strokeLinecap="round" strokeDasharray={dashed ? "5 4" : undefined} />
      {!dashed ? <path d="M0 0L-9 -4.5L-9 4.5Z" fill={color} transform={`translate(${x2} ${y2}) rotate(${angle})`} /> : null}
    </g>
  );
}

function Box({
  x,
  y,
  w,
  h,
  fill,
  label,
  sub,
  fontSize = 12,
}: {
  x: number | string;
  y: number | string;
  w: number | string;
  h: number | string;
  fill: string;
  label: string;
  sub?: string;
  fontSize?: number;
}) {
  const bx = Number(x);
  const by = Number(y);
  const bw = Number(w);
  const bh = Number(h);
  return (
    <g>
      <rect x={bx} y={by} width={bw} height={bh} rx="8" fill={fill} stroke={ink} strokeWidth="1.6" />
      <text x={bx + bw / 2} y={by + (sub ? bh / 2 - 5 : bh / 2 + 4)} textAnchor="middle" fontSize={fontSize} fontWeight="800" fill={ink}>
        {label}
      </text>
      {sub ? (
        <text x={bx + bw / 2} y={by + bh / 2 + 11} textAnchor="middle" fontSize="9" fontWeight="600" fill={ink} opacity="0.6">
          {sub}
        </text>
      ) : null}
    </g>
  );
}

function Frame({ label, children }: { label: string; children: ReactNode }) {
  return (
    <svg viewBox="0 0 400 230" role="img" aria-label={label} className="block h-auto w-full">
      <rect width="400" height="230" fill={paper} />
      {children}
    </svg>
  );
}

function Caption({ children }: { children: ReactNode }) {
  return (
    <span className="rounded-full border border-ink/15 bg-paper/80 px-2 py-0.5 text-[8px] font-bold uppercase tracking-[0.1em] text-ink/45">
      {children}
    </span>
  );
}

function CellDiscovery() {
  return (
    <Frame label="Microscope and cork cells from Robert Hooke's discovery">
      <rect x="54" y="48" width="96" height="128" rx="10" fill={sky} stroke={ink} strokeWidth="2" />
      <rect x="76" y="28" width="52" height="24" rx="6" fill={butter} stroke={ink} strokeWidth="2" />
      <rect x="82" y="66" width="40" height="54" rx="5" fill={paper} stroke={ink} strokeWidth="2" />
      <rect x="88" y="120" width="28" height="42" rx="4" fill={lime} stroke={ink} strokeWidth="2" />
      <path d="M84 176h42M92 184h26" stroke={ink} strokeWidth="4" strokeLinecap="round" />
      <text x="102" y="94" textAnchor="middle" fontSize="9" fontWeight="700" fill={ink} opacity="0.6">
        lens
      </text>
      <text x="102" y="202" textAnchor="middle" fontSize="10" fontWeight="800" fill={ink}>
        compound microscope
      </text>

      <path d="M178 70h34" stroke={ink} strokeWidth="2" strokeDasharray="4 4" />
      <rect x="216" y="46" width="150" height="116" rx="12" fill={butter} stroke={ink} strokeWidth="2" />
      {[0, 1, 2, 3].map((row) =>
        [0, 1, 2, 3].map((col) => (
          <rect key={`${row}-${col}`} x={226 + col * 34} y={58 + row * 26} width="28" height="20" rx="7" fill={paper} stroke={ink} strokeWidth="1.2" opacity="0.85" />
        )),
      )}
      <text x="291" y="178" textAnchor="middle" fontSize="10" fontWeight="800" fill={ink}>
        cork under the lens
      </text>
      <text x="200" y="220" textAnchor="middle" fontSize="9" fontWeight="600" fill={ink} opacity="0.55">
        Robert Hooke, 1665 · dead cork cells looked like tiny rooms
      </text>
    </Frame>
  );
}

function CellTheory() {
  const cards = [
    { year: "1665", name: "Hooke", note: "saw cell walls", fill: lime },
    { year: "1838", name: "Schleiden", note: "plants have cells", fill: tangerine },
    { year: "1839", name: "Schwann", note: "animals have cells", fill: sky },
    { year: "1855", name: "Virchow", note: "cells from cells", fill: berry },
  ];
  return (
    <Frame label="Cell theory timeline from Hooke to Virchow">
      <text x="200" y="30" textAnchor="middle" fontSize="13" fontWeight="900" fill={ink}>
        Cell theory timeline
      </text>
      {cards.map((card, index) => {
        const x = 32 + (index % 2) * 178;
        const y = index < 2 ? 58 : 134;
        return (
          <g key={card.year}>
            <rect x={x} y={y} width="158" height="58" rx="10" fill={card.fill} stroke={ink} strokeWidth="1.8" />
            <text x={x + 12} y={y + 20} fontSize="15" fontWeight="900" fill={ink}>
              {card.year}
            </text>
            <text x={x + 12} y={y + 38} fontSize="11" fontWeight="800" fill={ink}>
              {card.name}
            </text>
            <text x={x + 12} y={y + 50} fontSize="9" fontWeight="600" fill={ink} opacity="0.65">
              {card.note}
            </text>
          </g>
        );
      })}
      <Arrow x1={366} y1={87} x2={206} y2={87} width={2} dashed />
      <text x="200" y="212" textAnchor="middle" fontSize="9" fontWeight="700" fill={ink} opacity="0.6">
        All living things are made of cells · cell is the basic unit · new cells come from old cells
      </text>
    </Frame>
  );
}

function CellCompare() {
  return (
    <Frame label="Prokaryotic cell compared with eukaryotic cell">
      <ellipse cx="112" cy="116" rx="82" ry="64" fill={mint} stroke={ink} strokeWidth="2.4" />
      <path d="M58 150q24 -22 48 0t44 -8" fill="none" stroke={ink} strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="96" cy="98" r="12" fill={paper} stroke={ink} strokeWidth="1.6" />
      <path d="M184 112l20 8M184 124l18 2" stroke={ink} strokeWidth="2.2" strokeLinecap="round" />
      <text x="112" y="198" textAnchor="middle" fontSize="11" fontWeight="900" fill={ink}>
        Prokaryote
      </text>
      <text x="112" y="212" textAnchor="middle" fontSize="9" fontWeight="600" fill={ink} opacity="0.6">
        no nucleus · nucleoid free in cytoplasm
      </text>

      <ellipse cx="292" cy="116" rx="82" ry="66" fill={sky} stroke={ink} strokeWidth="2.4" />
      <circle cx="292" cy="102" r="24" fill={berry} stroke={ink} strokeWidth="2" />
      <circle cx="292" cy="102" r="8" fill={paper} stroke={ink} strokeWidth="1.4" />
      <ellipse cx="334" cy="150" rx="14" ry="8" fill={coral} stroke={ink} strokeWidth="1.5" />
      <ellipse cx="250" cy="152" rx="12" ry="7" fill={butter} stroke={ink} strokeWidth="1.5" />
      <text x="292" y="198" textAnchor="middle" fontSize="11" fontWeight="900" fill={ink}>
        Eukaryote
      </text>
      <text x="292" y="212" textAnchor="middle" fontSize="9" fontWeight="600" fill={ink} opacity="0.6">
        true nucleus · membrane-bound organelles
      </text>
      <line x1="202" y1="26" x2="202" y2="204" stroke={ink} strokeWidth="1.2" strokeDasharray="5 5" opacity="0.35" />
    </Frame>
  );
}

function CellMembrane() {
  return (
    <Frame label="Phospholipid bilayer with transport proteins">
      <text x="200" y="26" textAnchor="middle" fontSize="12" fontWeight="900" fill={ink}>
        Plasma membrane · selectively permeable
      </text>
      {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((index) => {
        const x = 38 + index * 28;
        return (
          <g key={index}>
            <circle cx={x} cy="82" r="7" fill={sky} stroke={ink} strokeWidth="1.2" />
            <path d={`M${x - 2} 89v20M${x + 2} 89v20`} stroke={ink} strokeWidth="1.4" />
            <circle cx={x} cy="136" r="7" fill={sky} stroke={ink} strokeWidth="1.2" />
            <path d={`M${x - 2} 129v-20M${x + 2} 129v-20`} stroke={ink} strokeWidth="1.4" />
          </g>
        );
      })}
      <rect x="148" y="70" width="24" height="78" rx="9" fill={tangerine} stroke={ink} strokeWidth="1.8" />
      <rect x="244" y="70" width="24" height="78" rx="9" fill={mint} stroke={ink} strokeWidth="1.8" />
      <text x="160" y="62" textAnchor="middle" fontSize="9" fontWeight="700" fill={ink}>
        channel
      </text>
      <Arrow x1="330" y1="46" x2="330" y2="166" color={ink} width={2} />
      <text x="342" y="58" fontSize="9" fontWeight="700" fill={ink}>
        in / out
      </text>
      <text x="38" y="104" fontSize="9" fontWeight="700" fill={ink} opacity="0.65">
        heads face water
      </text>
      <text x="38" y="124" fontSize="9" fontWeight="700" fill={ink} opacity="0.65">
        tails face water
      </text>
      <text x="200" y="206" textAnchor="middle" fontSize="9" fontWeight="600" fill={ink} opacity="0.6">
        diffusion, osmosis and active transport decide what enters the cell
      </text>
    </Frame>
  );
}

function CellOrganelles() {
  return (
    <Frame label="Animal cell organelle map">
      <path d="M74 118c0-52 42-82 126-82s126 30 126 82-42 82-126 82S74 170 74 118Z" fill={lime} stroke={ink} strokeWidth="2.4" />
      <circle cx="200" cy="112" r="32" fill={berry} stroke={ink} strokeWidth="2" />
      <circle cx="200" cy="112" r="10" fill={paper} stroke={ink} strokeWidth="1.4" />
      <text x="200" y="80" textAnchor="middle" fontSize="9" fontWeight="800" fill={ink}>
        nucleus
      </text>
      <ellipse cx="118" cy="150" rx="22" ry="12" fill={tangerine} stroke={ink} strokeWidth="1.8" transform="rotate(-18 118 150)" />
      <text x="112" y="176" textAnchor="middle" fontSize="8" fontWeight="700" fill={ink}>
        mitochondrion
      </text>
      <ellipse cx="286" cy="148" rx="22" ry="11" fill={mint} stroke={ink} strokeWidth="1.8" transform="rotate(14 286 148)" />
      <text x="290" y="174" textAnchor="middle" fontSize="8" fontWeight="700" fill={ink}>
        Golgi
      </text>
      <path d="M124 72q26 -14 52 0M124 82q26 -14 52 0" stroke={ink} strokeWidth="2.2" fill="none" />
      <text x="118" y="60" textAnchor="middle" fontSize="8" fontWeight="700" fill={ink}>
        rough ER
      </text>
      <circle cx="268" cy="78" r="9" fill={coral} stroke={ink} strokeWidth="1.6" />
      <text x="284" y="70" textAnchor="middle" fontSize="8" fontWeight="700" fill={ink}>
        lysosome
      </text>
      <circle cx="300" cy="112" r="5" fill={paper} stroke={ink} strokeWidth="1.2" />
      <circle cx="312" cy="100" r="4" fill={paper} stroke={ink} strokeWidth="1.2" />
      <text x="200" y="214" textAnchor="middle" fontSize="9" fontWeight="600" fill={ink} opacity="0.6">
        each organelle has one job · membrane keeps the team together
      </text>
    </Frame>
  );
}

function NucleusFlow() {
  return (
    <Frame label="Nucleus controls protein synthesis through mRNA">
      <circle cx="92" cy="112" r="56" fill={berry} stroke={ink} strokeWidth="2.4" />
      <path d="M64 92q14 10 28 0t28 0M64 112q14 10 28 0t28 0M64 132q14 10 28 0t28 0" fill="none" stroke={paper} strokeWidth="2.2" />
      <text x="92" y="186" textAnchor="middle" fontSize="10" fontWeight="900" fill={ink}>
        DNA in nucleus
      </text>
      <Arrow x1={152} y1={112} x2={216} y2={112} width={2.4} />
      <text x="184" y="100" textAnchor="middle" fontSize="9" fontWeight="800" fill={ink}>
        mRNA
      </text>
      <rect x="224" y="78" width="76" height="68" rx="12" fill={sky} stroke={ink} strokeWidth="2" />
      <text x="262" y="118" textAnchor="middle" fontSize="11" fontWeight="900" fill={ink}>
        ribosome
      </text>
      <path d="M264 146q16 12 32 0t32 0" fill="none" stroke={ink} strokeWidth="3" strokeLinecap="round" />
      <circle cx="270" cy="146" r="4" fill={coral} stroke={ink} strokeWidth="1" />
      <circle cx="292" cy="146" r="4" fill={coral} stroke={ink} strokeWidth="1" />
      <circle cx="314" cy="146" r="4" fill={coral} stroke={ink} strokeWidth="1" />
      <text x="308" y="166" textAnchor="middle" fontSize="9" fontWeight="800" fill={ink}>
        protein chain
      </text>
      <text x="200" y="214" textAnchor="middle" fontSize="9" fontWeight="600" fill={ink} opacity="0.6">
        DNA → RNA → protein · the nucleus writes the instructions
      </text>
    </Frame>
  );
}

function Endomembrane() {
  return (
    <Frame label="Endomembrane system moving proteins from ER to Golgi to membrane">
      <rect x="30" y="58" width="96" height="112" rx="14" fill={lime} stroke={ink} strokeWidth="2" />
      <path d="M44 82q34 -14 68 0M44 100q34 -14 68 0M44 118q34 -14 68 0M44 136q34 -14 68 0" fill="none" stroke={ink} strokeWidth="2" />
      {[0, 1, 2, 3, 4, 5].map((index) => (
        <circle key={index} cx={50 + index * 12} cy={76 + (index % 3) * 18} r="2.4" fill={ink} />
      ))}
      <text x="78" y="188" textAnchor="middle" fontSize="9" fontWeight="800" fill={ink}>
        rough ER
      </text>
      <Arrow x1={132} y1={114} x2={178} y2={114} width={2.4} />
      <text x="154" y="102" textAnchor="middle" fontSize="8" fontWeight="700" fill={ink}>
        vesicle
      </text>
      <path d="M186 78q34 -18 68 0M186 92q34 -18 68 0M186 106q34 -18 68 0" fill="none" stroke={ink} strokeWidth="2.4" />
      <text x="220" y="134" textAnchor="middle" fontSize="10" fontWeight="800" fill={ink}>
        Golgi
      </text>
      <Arrow x1={262} y1={126} x2={306} y2={92} width={2.4} />
      <circle cx="316" cy="80" r="10" fill={tangerine} stroke={ink} strokeWidth="1.6" />
      <text x="336" y="76" textAnchor="middle" fontSize="8" fontWeight="700" fill={ink}>
        vesicle
      </text>
      <path d="M330 40v150" stroke={ink} strokeWidth="3" strokeDasharray="7 5" />
      <text x="350" y="118" textAnchor="middle" fontSize="8" fontWeight="700" fill={ink} transform="rotate(90 350 118)">
        membrane
      </text>
      <text x="200" y="214" textAnchor="middle" fontSize="9" fontWeight="600" fill={ink} opacity="0.6">
        proteins are packed, labelled and shipped out of the cell
      </text>
    </Frame>
  );
}

function Mitochondria() {
  return (
    <Frame label="Mitochondrion with cristae and ATP output">
      <ellipse cx="190" cy="112" rx="126" ry="62" fill={tangerine} stroke={ink} strokeWidth="2.6" />
      <ellipse cx="190" cy="112" rx="108" ry="46" fill={paper} stroke={ink} strokeWidth="1.6" />
      {[0, 1, 2, 3, 4, 5].map((index) => {
        const x = 100 + index * 34;
        return <path key={index} d={`M${x} 78q12 34 0 68`} fill="none" stroke={coral} strokeWidth="3" strokeLinecap="round" />;
      })}
      <text x="190" y="56" textAnchor="middle" fontSize="9" fontWeight="800" fill={ink}>
        cristae increase surface area
      </text>
      <text x="150" y="118" textAnchor="middle" fontSize="10" fontWeight="800" fill={ink} opacity="0.7">
        matrix
      </text>
      <Box x="268" y="166" w="94" h="34" fill={mint} label="ATP" sub="usable energy" />
      <Arrow x1={318} y1={80} x2={318} y2={156} width={2} />
      <text x="318" y="72" textAnchor="middle" fontSize="8" fontWeight="700" fill={ink}>
        glucose + O₂
      </text>
      <text x="200" y="222" textAnchor="middle" fontSize="9" fontWeight="600" fill={ink} opacity="0.6">
        aerobic respiration happens here · more cristae, more energy
      </text>
    </Frame>
  );
}

function Plastids() {
  return (
    <Frame label="Chloroplast with thylakoid stacks making glucose">
      <ellipse cx="196" cy="118" rx="132" ry="70" fill={mint} stroke={ink} strokeWidth="2.6" />
      <ellipse cx="196" cy="118" rx="110" ry="52" fill={paper} stroke={ink} strokeWidth="1.4" opacity="0.8" />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((index) => {
        const x = 116 + (index % 4) * 42;
        const y = 94 + Math.floor(index / 4) * 34;
        return (
          <g key={index}>
            <ellipse cx={x} cy={y} rx="14" ry="6" fill={lime} stroke={ink} strokeWidth="1.2" />
            <ellipse cx={x} cy={y + 6} rx="14" ry="6" fill={lime} stroke={ink} strokeWidth="1.2" />
            <ellipse cx={x} cy={y + 12} rx="14" ry="6" fill={lime} stroke={ink} strokeWidth="1.2" />
          </g>
        );
      })}
      <text x="196" y="152" textAnchor="middle" fontSize="9" fontWeight="800" fill={ink} opacity="0.65">
        grana · thylakoid stacks
      </text>
      <Arrow x1={40} y1={54} x2={96} y2={88} color={tangerine} width={2.4} />
      <text x="38" y="46" fontSize="9" fontWeight="800" fill={ink}>
        sunlight
      </text>
      <Arrow x1={300} y1={180} x2={356} y2={204} color={ink} width={2} />
      <text x="352" y="196" textAnchor="end" fontSize="8" fontWeight="700" fill={ink}>
        O₂ + glucose
      </text>
      <text x="196" y="220" textAnchor="middle" fontSize="9" fontWeight="600" fill={ink} opacity="0.6">
        photosynthesis converts light + CO₂ + water into food
      </text>
    </Frame>
  );
}

function CellCycle() {
  const items = [
    { label: "G1", sub: "cell grows", x: 318, y: 112, fill: lime },
    { label: "S", sub: "DNA copies", x: 268, y: 42, fill: sky },
    { label: "G2", sub: "checks", x: 132, y: 42, fill: tangerine },
    { label: "M", sub: "divides", x: 82, y: 112, fill: berry },
  ];
  return (
    <Frame label="Cell cycle with G1, S, G2 and M phases">
      <circle cx="200" cy="112" r="74" fill="none" stroke={ink} strokeWidth="2" strokeDasharray="6 5" opacity="0.4" />
      <path d="M262 64a74 74 0 0 1 52 30" fill="none" stroke={ink} strokeWidth="2.4" />
      <path d="M310 146a74 74 0 0 1 -74 40" fill="none" stroke={ink} strokeWidth="2.4" />
      <path d="M138 178a74 74 0 0 1 -54 -50" fill="none" stroke={ink} strokeWidth="2.4" />
      <path d="M84 78a74 74 0 0 1 38 -32" fill="none" stroke={ink} strokeWidth="2.4" />
      {items.map((item) => (
        <g key={item.label}>
          <circle cx={item.x} cy={item.y} r="24" fill={item.fill} stroke={ink} strokeWidth="2" />
          <text x={item.x} y={item.y + 3} textAnchor="middle" fontSize="14" fontWeight="900" fill={ink}>
            {item.label}
          </text>
          <text x={item.x} y={item.y + 38} textAnchor="middle" fontSize="8" fontWeight="700" fill={ink} opacity="0.6">
            {item.sub}
          </text>
        </g>
      ))}
      <text x="200" y="108" textAnchor="middle" fontSize="11" fontWeight="900" fill={ink}>
        cell cycle
      </text>
      <text x="200" y="124" textAnchor="middle" fontSize="8" fontWeight="600" fill={ink} opacity="0.55">
        grow → copy → check → divide
      </text>
      <text x="200" y="220" textAnchor="middle" fontSize="9" fontWeight="600" fill={ink} opacity="0.6">
        interphase = G1 + S + G2 · longest part of the cycle
      </text>
    </Frame>
  );
}

function CurrentFlow() {
  return (
    <Frame label="Electrons drifting through a wire showing current">
      <rect x="34" y="82" width="332" height="46" rx="23" fill={sky} stroke={ink} strokeWidth="2.4" />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((index) => (
        <g key={index}>
          <circle cx={62 + index * 38} cy="105" r="8" fill={ink} />
          <text x={62 + index * 38} y="109" textAnchor="middle" fontSize="9" fontWeight="900" fill={paper}>
            −
          </text>
        </g>
      ))}
      <Arrow x1={320} y1={76} x2={374} y2={76} width={2.4} />
      <text x="372" y="64" textAnchor="end" fontSize="10" fontWeight="900" fill={ink}>
        current I
      </text>
      <text x="200" y="60" textAnchor="middle" fontSize="10" fontWeight="800" fill={ink} opacity="0.7">
        electrons drift opposite to conventional current
      </text>
      <Box x="112" y="156" w="176" h="42" fill={lime} label="Q = I × t" sub="charge = current × time" />
      <text x="200" y="218" textAnchor="middle" fontSize="9" fontWeight="600" fill={ink} opacity="0.6">
        1 ampere = 1 coulomb of charge passing every second
      </text>
    </Frame>
  );
}

function PotentialDifference() {
  return (
    <Frame label="Battery doing work on charge to create potential difference">
      <rect x="54" y="62" width="292" height="112" rx="12" fill={paper} stroke={ink} strokeWidth="2" />
      <rect x="86" y="92" width="54" height="52" rx="6" fill={butter} stroke={ink} strokeWidth="2" />
      <text x="113" y="120" textAnchor="middle" fontSize="20" fontWeight="900" fill={ink}>
        +
      </text>
      <text x="113" y="136" textAnchor="middle" fontSize="8" fontWeight="700" fill={ink}>
        6 V
      </text>
      <rect x="264" y="92" width="54" height="52" rx="6" fill={tangerine} stroke={ink} strokeWidth="2" />
      <text x="291" y="120" textAnchor="middle" fontSize="20" fontWeight="900" fill={ink}>
        −
      </text>
      <path d="M140 100h124M140 136h124" stroke={ink} strokeWidth="2.4" />
      <circle cx="202" cy="118" r="16" fill={lime} stroke={ink} strokeWidth="2" />
      <text x="202" y="123" textAnchor="middle" fontSize="12" fontWeight="900" fill={ink}>
        W
      </text>
      <text x="202" y="152" textAnchor="middle" fontSize="8" fontWeight="700" fill={ink} opacity="0.6">
        work done per charge
      </text>
      <Arrow x1={228} y1={82} x2={268} y2={82} width={2} />
      <text x="248" y="72" textAnchor="middle" fontSize="8" fontWeight="700" fill={ink}>
        energy
      </text>
      <Box x="86" y="182" w="228" h="34" fill={sky} label="V = W / Q" sub="1 volt = 1 joule per coulomb" />
    </Frame>
  );
}

function OhmsLaw() {
  return (
    <Frame label="Voltage current graph as a straight line through origin">
      <line x1="72" y1="182" x2="360" y2="182" stroke={ink} strokeWidth="2.4" />
      <line x1="72" y1="182" x2="72" y2="42" stroke={ink} strokeWidth="2.4" />
      <path d="M72 182L322 54" stroke={berry} strokeWidth="4" strokeLinecap="round" />
      <circle cx="322" cy="54" r="5" fill={berry} stroke={ink} strokeWidth="1.6" />
      <text x="352" y="200" textAnchor="middle" fontSize="11" fontWeight="800" fill={ink}>
        I
      </text>
      <text x="56" y="44" textAnchor="middle" fontSize="11" fontWeight="800" fill={ink}>
        V
      </text>
      <text x="200" y="208" textAnchor="middle" fontSize="8" fontWeight="700" fill={ink} opacity="0.6">
        straight line through origin · slope = R
      </text>
      <Box x="252" y="146" w="112" h="40" fill={lime} label="V = IR" sub="R stays constant" />
      <text x="198" y="68" fontSize="10" fontWeight="700" fill={ink} opacity="0.7" transform="rotate(-36 198 68)">
        slope = V / I = R
      </text>
      <text x="198" y="26" textAnchor="middle" fontSize="10" fontWeight="800" fill={ink}>
        Ohm&apos;s law · at constant temperature
      </text>
    </Frame>
  );
}

function ResistanceFactors() {
  return (
    <Frame label="Resistance depends on length area and material">
      <rect x="70" y="86" width="230" height="46" rx="23" fill={tangerine} stroke={ink} strokeWidth="2.4" />
      <path d="M70 78h230M70 140h230" stroke={ink} strokeWidth="1.2" strokeDasharray="4 4" opacity="0.4" />
      <Arrow x1={70} y1={58} x2={300} y2={58} width={1.8} />
      <text x="185" y="48" textAnchor="middle" fontSize="10" fontWeight="800" fill={ink}>
        length L
      </text>
      <Arrow x1={316} y1={86} x2={316} y2={132} width={1.8} />
      <text x="332" y="114" fontSize="10" fontWeight="800" fill={ink}>
        area A
      </text>
      <Box x="84" y="162" w="240" h="42" fill={lime} label="R = ρL / A" sub="ρ = material resistivity" />
      <text x="200" y="220" textAnchor="middle" fontSize="9" fontWeight="600" fill={ink} opacity="0.6">
        longer wire = more resistance · thicker wire = less resistance
      </text>
    </Frame>
  );
}

function SeriesCircuit() {
  return (
    <Frame label="Three resistors in series sharing one current">
      <rect x="50" y="60" width="300" height="124" rx="12" fill={paper} stroke={ink} strokeWidth="2" />
      <path d="M86 100h70l14-12 14 24 14-24 14 24 14-12h70M86 100v50h228v-50" fill="none" stroke={ink} strokeWidth="2.4" />
      <rect x="86" y="140" width="40" height="20" rx="4" fill={butter} stroke={ink} strokeWidth="2" />
      <text x="106" y="154" textAnchor="middle" fontSize="12" fontWeight="900" fill={ink}>
        V
      </text>
      <circle cx="150" cy="170" r="13" fill={sky} stroke={ink} strokeWidth="2" />
      <text x="150" y="175" textAnchor="middle" fontSize="10" fontWeight="900" fill={ink}>
        A
      </text>
      <text x="230" y="78" textAnchor="middle" fontSize="9" fontWeight="700" fill={ink}>
        R₁ → R₂ → R₃
      </text>
      <text x="260" y="122" textAnchor="middle" fontSize="10" fontWeight="900" fill={ink}>
        same I
      </text>
      <Box x="86" y="192" w="228" h="30" fill={lime} label="Rₛ = R₁ + R₂ + R₃" />
      <text x="200" y="36" textAnchor="middle" fontSize="9" fontWeight="700" fill={ink} opacity="0.6">
        one path · voltage divides · current stays same
      </text>
    </Frame>
  );
}

function ParallelCircuit() {
  return (
    <Frame label="Two resistors in parallel sharing one voltage">
      <rect x="50" y="56" width="300" height="132" rx="12" fill={paper} stroke={ink} strokeWidth="2" />
      <path d="M90 92h64M184 92h64M90 92v64h172V92" fill="none" stroke={ink} strokeWidth="2.4" />
      <path d="M154 92v64M248 92v64" stroke={ink} strokeWidth="2.4" />
      <path d="M154 112l12-8 12 16 12-16 12 8" fill="none" stroke={ink} strokeWidth="2.2" />
      <path d="M248 112l12-8 12 16 12-16 12 8" fill="none" stroke={ink} strokeWidth="2.2" />
      <text x="178" y="150" textAnchor="middle" fontSize="9" fontWeight="700" fill={ink}>
        R₁
      </text>
      <text x="272" y="150" textAnchor="middle" fontSize="9" fontWeight="700" fill={ink}>
        R₂
      </text>
      <rect x="90" y="148" width="34" height="16" rx="4" fill={butter} stroke={ink} strokeWidth="1.8" />
      <text x="107" y="160" textAnchor="middle" fontSize="10" fontWeight="900" fill={ink}>
        V
      </text>
      <text x="200" y="88" textAnchor="middle" fontSize="9" fontWeight="800" fill={ink}>
        same V across both branches
      </text>
      <text x="200" y="204" textAnchor="middle" fontSize="9" fontWeight="700" fill={ink}>
        1/Rₚ = 1/R₁ + 1/R₂ · current divides
      </text>
      <text x="200" y="38" textAnchor="middle" fontSize="9" fontWeight="700" fill={ink} opacity="0.6">
        more branches · less total resistance
      </text>
    </Frame>
  );
}

function HeatingEffect() {
  return (
    <Frame label="Resistor heating up and producing heat energy">
      <rect x="76" y="86" width="248" height="48" rx="12" fill={coral} stroke={ink} strokeWidth="2.4" />
      <path d="M110 86l12-18 12 36 12-36 12 36 12-18h90" fill="none" stroke={ink} strokeWidth="2.4" />
      {[0, 1, 2, 3, 4].map((index) => (
        <path
          key={index}
          d={`M${104 + index * 42} ${58 - (index % 2) * 8}q10 -14 20 0`}
          fill="none"
          stroke={ink}
          strokeWidth="2"
          strokeLinecap="round"
          opacity="0.55"
        />
      ))}
      <text x="200" y="114" textAnchor="middle" fontSize="12" fontWeight="900" fill={ink}>
        heat
      </text>
      <Box x="84" y="158" w="232" h="46" fill={butter} label="H = I²Rt" sub="Joule's law of heating" />
      <text x="200" y="222" textAnchor="middle" fontSize="9" fontWeight="600" fill={ink} opacity="0.6">
        extra electrical energy becomes heat · this is why wires warm up
      </text>
    </Frame>
  );
}

function ElectricPower() {
  return (
    <Frame label="Electric bulb showing power ratings">
      <circle cx="146" cy="110" r="56" fill={butter} stroke={ink} strokeWidth="2.4" />
      <path d="M128 74q18-14 36 0M122 92q24-16 48 0" fill="none" stroke={ink} strokeWidth="2.4" />
      <rect x="128" y="152" width="36" height="18" rx="4" fill={ink} />
      <path d="M136 170v18M156 170v18M146 188v14" stroke={ink} strokeWidth="2.4" />
      {[0, 1, 2, 3].map((index) => (
        <path key={index} d={`M${206 + index * 26} 74v76`} stroke={index % 2 ? coral : tangerine} strokeWidth="3" strokeLinecap="round" opacity="0.7" />
      ))}
      <text x="146" y="208" textAnchor="middle" fontSize="10" fontWeight="900" fill={ink}>
        power = energy per second
      </text>
      <Box x="238" y="152" w="132" h="46" fill={lime} label="P = VI = I²R" sub="watt = volt × ampere" />
      <text x="304" y="88" textAnchor="middle" fontSize="9" fontWeight="700" fill={ink} opacity="0.65">
        60 W bulb
      </text>
    </Frame>
  );
}

function QuadraticIntro() {
  return (
    <Frame label="Standard form of a quadratic equation">
      <text x="200" y="72" textAnchor="middle" fontSize="20" fontWeight="900" fill={ink}>
        ax² + bx + c = 0
      </text>
      <line x1="66" y1="92" x2="334" y2="92" stroke={ink} strokeWidth="1.6" opacity="0.25" />
      <Box x="56" y="118" w="86" h="54" fill={lime} label="a ≠ 0" sub="degree 2" />
      <Box x="154" y="118" w="86" h="54" fill={sky} label="b" sub="linear term" />
      <Box x="252" y="118" w="86" h="54" fill={butter} label="c" sub="constant" />
      <text x="200" y="202" textAnchor="middle" fontSize="9" fontWeight="600" fill={ink} opacity="0.6">
        highest power of x is 2 · one variable · real numbers a, b, c
      </text>
      <text x="200" y="218" textAnchor="middle" fontSize="9" fontWeight="700" fill={ink} opacity="0.7">
        example: 2x² − 5x + 3 = 0
      </text>
    </Frame>
  );
}

function QuadraticFactor() {
  return (
    <Frame label="Splitting the middle term to factorise a quadratic">
      <text x="200" y="34" textAnchor="middle" fontSize="12" fontWeight="900" fill={ink}>
        split the middle term
      </text>
      <Box x="42" y="54" w="140" h="46" fill={lime} label="x² + (p+q)x + pq" />
      <Arrow x1={202} y1={77} x2={238} y2={77} width={2.2} />
      <Box x="248" y="54" w="112" h="46" fill={sky} label="(x+p)(x+q)" />
      <text x="200" y="132" textAnchor="middle" fontSize="11" fontWeight="800" fill={ink}>
        x² + (p+q)x + pq = (x+p)(x+q)
      </text>
      <Box x="62" y="150" w="120" h="40" fill={butter} label="product = c" sub="p × q" />
      <Box x="218" y="150" w="120" h="40" fill={berry} label="sum = b" sub="p + q" />
      <text x="200" y="216" textAnchor="middle" fontSize="9" fontWeight="600" fill={ink} opacity="0.6">
        find two numbers that multiply to c and add to b
      </text>
    </Frame>
  );
}

function QuadraticCompleteSquare() {
  return (
    <Frame label="Completing the square as an area model">
      <rect x="70" y="50" width="120" height="120" fill={lime} stroke={ink} strokeWidth="2" />
      <text x="130" y="116" textAnchor="middle" fontSize="26" fontWeight="900" fill={ink}>
        x²
      </text>
      <rect x="190" y="50" width="52" height="120" fill={sky} stroke={ink} strokeWidth="2" />
      <text x="216" y="116" textAnchor="middle" fontSize="20" fontWeight="900" fill={ink}>
        bx
      </text>
      <rect x="70" y="170" width="120" height="36" fill={sky} stroke={ink} strokeWidth="2" />
      <text x="130" y="194" textAnchor="middle" fontSize="16" fontWeight="900" fill={ink}>
        bx
      </text>
      <rect x="190" y="170" width="52" height="36" fill={butter} stroke={ink} strokeWidth="2" />
      <text x="216" y="194" textAnchor="middle" fontSize="14" fontWeight="900" fill={ink}>
        b²
      </text>
      <path d="M190 50v156M70 170h172" stroke={ink} strokeWidth="1.2" strokeDasharray="4 4" opacity="0.4" />
      <Box x="268" y="74" w="112" h="56" fill={mint} label="(x+b)²" sub="perfect square" />
      <text x="200" y="222" textAnchor="middle" fontSize="9" fontWeight="600" fill={ink} opacity="0.6">
        add (b/2)² to both sides to make a perfect square
      </text>
    </Frame>
  );
}

function QuadraticFormula() {
  return (
    <Frame label="Quadratic formula with coefficients a b and c">
      <text x="200" y="66" textAnchor="middle" fontSize="18" fontWeight="900" fill={ink}>
        x = (−b ± √(b² − 4ac)) / 2a
      </text>
      <Box x="52" y="96" w="84" h="48" fill={lime} label="a" sub="x² coefficient" />
      <Box x="158" y="96" w="84" h="48" fill={sky} label="b" sub="x coefficient" />
      <Box x="264" y="96" w="84" h="48" fill={butter} label="c" sub="constant" />
      <path d="M94 144v18M200 144v18M306 144v18M94 162h212" stroke={ink} strokeWidth="1.4" strokeDasharray="4 4" opacity="0.4" />
      <Box x="86" y="174" w="228" h="36" fill={berry} label="plug in → simplify → two roots" fontSize={10} />
    </Frame>
  );
}

function QuadraticDiscriminant() {
  return (
    <Frame label="Three parabolas showing positive zero and negative discriminant">
      {[0, 1, 2].map((index) => {
        const x = 20 + index * 128;
        const label = ["D > 0", "D = 0", "D < 0"][index];
        const note = ["two roots", "one root", "no real root"][index];
        return (
          <g key={label}>
            <rect x={x} y="40" width="112" height="132" rx="10" fill={paper} stroke={ink} strokeWidth="1.4" />
            <line x1={x + 10} y1="128" x2={x + 102} y2="128" stroke={ink} strokeWidth="1.6" />
            <path
              d={
                index === 0
                  ? `M${x + 18} 64Q${x + 56} 150 ${x + 94} 64`
                  : index === 1
                    ? `M${x + 18} 64Q${x + 56} 136 ${x + 94} 64`
                    : `M${x + 18} 64Q${x + 56} 112 ${x + 94} 64`
              }
              fill="none"
              stroke={index === 0 ? berry : index === 1 ? mint : sky}
              strokeWidth="3"
              strokeLinecap="round"
            />
            {index < 2 ? <circle cx={x + 56} cy={index === 0 ? 100 : 128} r="3.4" fill={ink} /> : null}
            <text x={x + 56} y="162" textAnchor="middle" fontSize="11" fontWeight="900" fill={ink}>
              {label}
            </text>
            <text x={x + 56} y="186" textAnchor="middle" fontSize="8" fontWeight="700" fill={ink} opacity="0.6">
              {note}
            </text>
          </g>
        );
      })}
      <text x="200" y="216" textAnchor="middle" fontSize="9" fontWeight="700" fill={ink} opacity="0.6">
        discriminant D = b² − 4ac decides the nature of roots
      </text>
    </Frame>
  );
}

function QuadraticWordProblem() {
  return (
    <Frame label="Rectangle area word problem turned into a quadratic equation">
      <rect x="58" y="74" width="180" height="104" fill={lime} stroke={ink} strokeWidth="2.4" />
      <text x="148" y="124" textAnchor="middle" fontSize="13" fontWeight="900" fill={ink}>
        area = 180
      </text>
      <text x="148" y="146" textAnchor="middle" fontSize="10" fontWeight="700" fill={ink} opacity="0.65">
        length × breadth
      </text>
      <Arrow x1={58} y1={58} x2={238} y2={58} width={1.8} />
      <text x="148" y="48" textAnchor="middle" fontSize="10" fontWeight="800" fill={ink}>
        x + 3
      </text>
      <Arrow x1={42} y1={74} x2={42} y2={178} width={1.8} />
      <text x="30" y="130" textAnchor="middle" fontSize="10" fontWeight="800" fill={ink} transform="rotate(-90 30 130)">
        x
      </text>
      <Box x="256" y="74" w="122" h="46" fill={sky} label="x(x+3)=180" />
      <Box x="256" y="130" w="122" h="46" fill={butter} label="x²+3x−180=0" fontSize={10} />
      <text x="200" y="206" textAnchor="middle" fontSize="9" fontWeight="700" fill={ink} opacity="0.65">
        take the positive root · length cannot be negative
      </text>
    </Frame>
  );
}

function QuadraticSpeed() {
  return (
    <Frame label="Speed distance time equation forming a quadratic">
      <path d="M40 126h320" stroke={ink} strokeWidth="3" strokeLinecap="round" />
      <path d="M80 126l22-14M80 126l22 14" stroke={ink} strokeWidth="3" strokeLinecap="round" />
      <text x="200" y="96" textAnchor="middle" fontSize="10" fontWeight="900" fill={ink}>
        distance = 120 km
      </text>
      <Box x="30" y="46" w="130" h="40" fill={lime} label="speed = x" sub="km/h" />
      <Box x="240" y="46" w="130" h="40" fill={tangerine} label="time = 120/x" sub="hours" />
      <Box x="66" y="158" w="268" h="44" fill={butter} label="120/x − 120/(x+10) = 1" fontSize={10} />
      <text x="200" y="220" textAnchor="middle" fontSize="9" fontWeight="600" fill={ink} opacity="0.6">
        slower speed minus faster speed gives the extra time
      </text>
    </Frame>
  );
}

function QuadraticReducible() {
  return (
    <Frame label="Reducible equation converted into a quadratic by substitution">
      <Box x="36" y="54" w="144" h="54" fill={coral} label="x⁴ − 5x² + 4 = 0" fontSize={11} />
      <Arrow x1={190} y1={81} x2={222} y2={81} width={2.2} />
      <text x="206" y="68" textAnchor="middle" fontSize="9" fontWeight="800" fill={ink}>
        let y = x²
      </text>
      <Box x="232" y="54" w="132" h="54" fill={lime} label="y² − 5y + 4 = 0" fontSize={11} />
      <text x="200" y="138" textAnchor="middle" fontSize="11" fontWeight="800" fill={ink}>
        solve for y → then put back y = x²
      </text>
      <Box x="74" y="154" w="108" h="34" fill={sky} label="y = 1, 4" />
      <Box x="218" y="154" w="108" h="34" fill={butter} label="x = ±1, ±2" />
      <text x="200" y="214" textAnchor="middle" fontSize="9" fontWeight="600" fill={ink} opacity="0.6">
        substitution turns a tough equation into a familiar quadratic
      </text>
    </Frame>
  );
}

function splitSvgText(value: string, maxChars: number, maxLines = 2) {
  const clean = value
    .replace(/\$([^$]*)\$/g, (_match, body: string) => body.replace(/\\[A-Za-z]+/g, "").replace(/[{}^_]/g, ""))
    .replace(/\s+/g, " ")
    .trim();
  if (!clean) return [""];
  const words = clean.split(" ");
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length <= maxChars || !current) {
      current = candidate;
    } else {
      lines.push(current);
      current = word;
      if (lines.length === maxLines - 1) break;
    }
  }
  if (current && lines.length < maxLines) lines.push(current);
  return lines.slice(0, maxLines).map((line, index) => {
    const isLast = index === lines.length - 1 || index === maxLines - 1;
    if (isLast && line.length > maxChars) return `${line.slice(0, maxChars - 1).trimEnd()}...`;
    return line;
  });
}

function FallbackTopicMap({
  title,
  chapter,
  tone,
  summary,
  example,
}: {
  title: string;
  chapter: string;
  tone: string;
  summary?: string;
  example?: string;
}) {
  const cleanTitle = title.trim();
  const titleLines = splitSvgText(cleanTitle, 34, 2);
  const shortChapter = splitSvgText(chapter, 52, 1)[0] ?? chapter;
  const concept = (summary ?? "").replace(/\s+/g, " ").trim();
  const sentences = concept.split(/(?<=[.!?])\s+/).filter(Boolean);
  const definition = sentences[0] ?? cleanTitle;
  const worked = example?.trim() || sentences[1] || `Used while solving ${cleanTitle}`;
  const recall = `Explain ${cleanTitle} in one line`;
  const nodes = [
    { x: 24, fill: mint, label: "Definition", body: splitSvgText(definition, 19, 2) },
    { x: 148, fill: butter, label: "Example", body: splitSvgText(worked, 19, 2) },
    { x: 272, fill: sky, label: "Recall", body: splitSvgText(recall, 19, 2) },
  ];
  return (
    <Frame label={`Concept map for ${cleanTitle}`}>
      <rect x="14" y="14" width="372" height="202" rx="16" fill={paper} stroke={ink} strokeWidth="1.4" opacity="0.55" />
      <text x="200" y="36" textAnchor="middle" fontSize="9" fontWeight="800" fill={ink} opacity="0.45" letterSpacing="2">
        TOPIC MAP
      </text>
      <rect x="70" y="46" width="260" height="56" rx="12" fill={tone} stroke={ink} strokeWidth="2" />
      {titleLines.map((line, index) => (
        <text
          key={`${line}-${index}`}
          x="200"
          y={titleLines.length > 1 ? 68 + index * 14 : 78}
          textAnchor="middle"
          fontSize={titleLines.length > 1 ? 11 : 13}
          fontWeight="800"
          fill={ink}
        >
          {line}
        </text>
      ))}
      <path d="M200 102v18M200 120H72v16M200 120h128v16M200 120v16" stroke={ink} strokeWidth="1.6" strokeLinecap="round" />
      {nodes.map((node) => (
        <g key={node.label}>
          <rect x={node.x} y="136" width="104" height="58" rx="10" fill={node.fill} stroke={ink} strokeWidth="1.6" />
          <text x={node.x + 52} y="153" textAnchor="middle" fontSize="10" fontWeight="800" fill={ink}>
            {node.label}
          </text>
          {node.body.map((line, index) => (
            <text key={`${node.label}-${index}`} x={node.x + 52} y={168 + index * 11} textAnchor="middle" fontSize="7.2" fontWeight="600" fill={ink} opacity="0.68">
              {line}
            </text>
          ))}
        </g>
      ))}
      <text x="200" y="209" textAnchor="middle" fontSize="8.5" fontWeight="600" fill={ink} opacity="0.55">
        {shortChapter}
      </text>
    </Frame>
  );
}

type Visual = { label: string; body: ReactNode };

function visualsFor(subject: string, chapter: string): Visual[] | null {
  const s = subject.toLowerCase();
  const c = chapter.toLowerCase();
  if (c.includes("cell biology") && (s.includes("biology") || s.includes("science"))) {
    return [
      { label: "Hooke's cork cells under a microscope", body: <CellDiscovery /> },
      { label: "Cell theory timeline", body: <CellTheory /> },
      { label: "Prokaryotic vs eukaryotic cell", body: <CellCompare /> },
      { label: "Plasma membrane bilayer and transport", body: <CellMembrane /> },
      { label: "Organelle map of an animal cell", body: <CellOrganelles /> },
      { label: "Nucleus controlling protein synthesis", body: <NucleusFlow /> },
      { label: "Endomembrane system and secretion", body: <Endomembrane /> },
      { label: "Mitochondrion and ATP production", body: <Mitochondria /> },
      { label: "Chloroplast and photosynthesis", body: <Plastids /> },
      { label: "Cell cycle phases", body: <CellCycle /> },
    ];
  }
  if (c.includes("current electricity") && s.includes("physics")) {
    return [
      { label: "Current as flow of charge", body: <CurrentFlow /> },
      { label: "Potential difference and work done", body: <PotentialDifference /> },
      { label: "Ohm's law voltage current graph", body: <OhmsLaw /> },
      { label: "Factors affecting resistance", body: <ResistanceFactors /> },
      { label: "Resistors in series", body: <SeriesCircuit /> },
      { label: "Resistors in parallel", body: <ParallelCircuit /> },
      { label: "Heating effect and Joule's law", body: <HeatingEffect /> },
      { label: "Electric power and energy", body: <ElectricPower /> },
    ];
  }
  if (c.includes("quadratic") && s.includes("mathematics")) {
    return [
      { label: "Standard form of a quadratic equation", body: <QuadraticIntro /> },
      { label: "Factorisation by splitting the middle term", body: <QuadraticFactor /> },
      { label: "Completing the square area model", body: <QuadraticCompleteSquare /> },
      { label: "The quadratic formula", body: <QuadraticFormula /> },
      { label: "Discriminant and nature of roots", body: <QuadraticDiscriminant /> },
      { label: "Word problem to quadratic equation", body: <QuadraticWordProblem /> },
      { label: "Speed distance and time equation", body: <QuadraticSpeed /> },
      { label: "Reducible equations by substitution", body: <QuadraticReducible /> },
    ];
  }
  return null;
}

export function hasTopicVisuals(subject: string, chapter: string) {
  return Boolean(visualsFor(subject, chapter));
}

export function TopicVisual({
  subject,
  chapter,
  index,
  title,
  summary,
  example,
  compact = false,
}: {
  subject: string;
  chapter: string;
  index: number;
  title: string;
  summary?: string;
  example?: string;
  compact?: boolean;
}) {
  const visuals = visualsFor(subject, chapter);
  const visual = visuals?.[index];
  const source = visual ? sources[bookSlug(subject, chapter)]?.[String(index + 1)] : undefined;
  const tone = tones[index % tones.length];
  return (
    <figure className={cn("notebook-page relative overflow-hidden rounded-2xl border-2 border-ink/25 bg-paper shadow-[4px_4px_0_0_rgba(11,11,12,0.12)]", compact ? "p-2" : "p-2.5")}>
      <div className="flex items-center justify-between gap-2 px-0.5 pb-1.5">
        <span className="mono-label flex items-center gap-1 text-ink/45">
          <span className="h-1.5 w-1.5 rounded-full" style={{ background: tone }} />
          Fig 2.{index + 1} · topic visual
        </span>
        <Caption>{source ? "free source · credited" : visual ? "original · NCERT-aligned" : "auto · topic map"}</Caption>
      </div>
      <div className={cn("overflow-hidden rounded-xl border border-ink/15 bg-paper", source ? "flex h-[220px] items-center justify-center p-1" : "bg-paper")}>
        {source ? (
          <Image
            src={source.src}
            alt={`${title} - sourced diagram`}
            width={source.width}
            height={source.height}
            sizes="(min-width: 1280px) 320px, (min-width: 1024px) 300px, 92vw"
            unoptimized={source.src.endsWith(".gif")}
            className="h-full w-full object-contain"
          />
        ) : (
          visual?.body ?? <FallbackTopicMap title={title} chapter={chapter} tone={tone} summary={summary} example={example} />
        )}
      </div>
      <figcaption className="mt-1.5 px-0.5 text-[9px] font-semibold leading-snug text-ink/55">
        <span className="block">
          {title} · {source ? "Wikimedia Commons" : visual?.label ?? "concept map"}
        </span>
        {source ? (
          <span className="mt-0.5 flex items-center gap-1 text-[8px] font-bold uppercase tracking-[0.08em] text-ink/40">
            <a href={source.source} target="_blank" rel="noreferrer" title={source.title} className="truncate underline decoration-ink/20 underline-offset-2 hover:text-ink">
              {source.author}
            </a>
            <span aria-hidden>·</span>
            {source.licenseUrl ? (
              <a href={source.licenseUrl} target="_blank" rel="noreferrer" className="shrink-0 underline decoration-ink/20 underline-offset-2 hover:text-ink">
                {source.license}
              </a>
            ) : (
              <span className="shrink-0">{source.license}</span>
            )}
          </span>
        ) : (
          <span className="mt-0.5 block text-[8px] font-bold uppercase tracking-[0.08em] text-ink/35">original in-house figure</span>
        )}
      </figcaption>
    </figure>
  );
}
