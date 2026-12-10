import { cn } from "@/lib/utils";

type DiagramKind = "cell" | "circuit" | "parabola";

type Props = {
  subject: string;
  chapter: string;
  className?: string;
};

const ink = "var(--color-ink)";
const mint = "var(--color-mint)";
const butter = "var(--color-butter)";
const berry = "var(--color-berry)";
const tangerine = "var(--color-tangerine)";
const sky = "var(--color-sky)";
const paper = "#fffdf6";

function diagramFor(subject: string, chapter: string): DiagramKind | null {
  const haystack = `${subject} ${chapter}`.toLowerCase();
  if (haystack.includes("quadratic")) return "parabola";
  if (haystack.includes("current electricity")) return "circuit";
  if (haystack.includes("cell biology") || (haystack.includes("biology") && haystack.includes("cell"))) return "cell";
  return null;
}

function Badge({ n, x, y }: { n: number; x: number; y: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r="9.5" fill={paper} stroke={ink} strokeWidth="1.8" />
      <text x={x} y={y + 3.5} textAnchor="middle" fontSize="10" fontWeight="700" fill={ink}>
        {n}
      </text>
    </g>
  );
}

function CellDiagram() {
  const ribosomes: [number, number][] = [
    [245, 130],
    [215, 205],
    [255, 235],
    [300, 145],
    [410, 300],
    [430, 110],
    [500, 205],
    [515, 245],
    [275, 300],
    [370, 260],
  ];
  return (
    <svg viewBox="0 0 720 400" role="img" aria-label="Labelled animal cell diagram" className="h-auto w-full">
      <ellipse cx="360" cy="210" rx="225" ry="150" fill={paper} stroke={ink} strokeWidth="3" />
      <ellipse cx="360" cy="210" rx="214" ry="139" fill="none" stroke={ink} strokeWidth="1.4" opacity="0.28" />

      {ribosomes.map(([x, y], index) => (
        <circle key={`ribosome-${index}`} cx={x} cy={y} r="3.2" fill={ink} opacity="0.55" />
      ))}

      <circle cx="330" cy="200" r="60" fill={mint} fillOpacity="0.32" stroke={ink} strokeWidth="2.6" />
      <circle cx="330" cy="200" r="53" fill="none" stroke={ink} strokeWidth="1.2" opacity="0.45" />
      <circle cx="345" cy="188" r="16" fill={berry} fillOpacity="0.55" stroke={ink} strokeWidth="1.8" />
      <path
        d="M303 205c8-9 17-8 22 3s14 9 20-2M312 222c9-6 15 2 22 5s16 1 22-5"
        fill="none"
        stroke={ink}
        strokeWidth="1.6"
        strokeLinecap="round"
        opacity="0.5"
      />

      <g fill="none" stroke={ink} strokeWidth="2" strokeLinecap="round" opacity="0.8">
        <path d="M392 232q16-12 32 0t32 0t32 0" />
        <path d="M395 246q16-12 32 0t32 0t28 0" />
        <path d="M399 260q15-11 30 0t30 0" />
      </g>
      <g fill={ink} opacity="0.6">
        <circle cx="405" cy="236" r="2.2" />
        <circle cx="428" cy="242" r="2.2" />
        <circle cx="452" cy="236" r="2.2" />
        <circle cx="475" cy="250" r="2.2" />
        <circle cx="448" cy="262" r="2.2" />
      </g>

      <g fill="none" stroke={ink} strokeWidth="2" strokeLinecap="round" opacity="0.7">
        <path d="M190 150q18-14 36 0t36 0" />
        <path d="M194 164q18-14 36 0t36 0" />
        <path d="M199 178q17-13 34 0t30 0" />
      </g>

      <g transform="translate(455 115) rotate(-14)">
        <rect width="110" height="45" rx="22" fill={tangerine} fillOpacity="0.3" stroke={ink} strokeWidth="2.6" />
        <path
          d="M18 22h13l7-10 8 20 8-20 8 20 8-10h22"
          fill="none"
          stroke={ink}
          strokeWidth="1.8"
          strokeLinejoin="round"
          opacity="0.75"
        />
      </g>

      <g transform="translate(215 280) rotate(12)">
        <rect width="92" height="38" rx="19" fill={tangerine} fillOpacity="0.22" stroke={ink} strokeWidth="2.2" />
        <path
          d="M16 19h11l6-8 7 16 7-16 7 16 6-8h20"
          fill="none"
          stroke={ink}
          strokeWidth="1.6"
          strokeLinejoin="round"
          opacity="0.7"
        />
      </g>

      <g fill="none" stroke={ink} strokeWidth="2.2" strokeLinecap="round">
        <path d="M455 268q32-15 64 0" />
        <path d="M459 280q28-13 56 0" />
        <path d="M464 292q23-11 46 0" />
        <path d="M468 304q18-9 36 0" />
      </g>
      <g fill={ink} opacity="0.6">
        <circle cx="447" cy="288" r="3" />
        <circle cx="530" cy="286" r="3" />
        <circle cx="512" cy="312" r="3.4" />
      </g>

      <circle cx="410" cy="326" r="18" fill={butter} fillOpacity="0.65" stroke={ink} strokeWidth="2.2" />
      <g fill={ink} opacity="0.6">
        <circle cx="404" cy="321" r="2.2" />
        <circle cx="414" cy="325" r="2.2" />
        <circle cx="408" cy="332" r="2.2" />
      </g>

      <g stroke={ink} strokeWidth="3.2" strokeLinecap="round">
        <path d="M270 334h30" />
        <path d="M285 319v30" />
      </g>

      <circle cx="500" cy="205" r="7" fill="none" stroke={ink} strokeWidth="1.6" opacity="0.6" />
      <circle cx="245" cy="120" r="8" fill="none" stroke={ink} strokeWidth="1.6" opacity="0.5" />
      <circle cx="375" cy="150" r="5" fill="none" stroke={ink} strokeWidth="1.5" opacity="0.5" />

      <Badge n={1} x={360} y={82} />
      <Badge n={2} x={250} y={100} />
      <Badge n={3} x={290} y={228} />
      <Badge n={4} x={372} y={168} />
      <Badge n={5} x={382} y={242} />
      <Badge n={6} x={493} y={228} />
      <Badge n={7} x={180} y={196} />
      <Badge n={8} x={522} y={92} />
      <Badge n={9} x={540} y={312} />
      <Badge n={10} x={432} y={340} />
      <Badge n={11} x={258} y={340} />
      <Badge n={12} x={426} y={104} />
    </svg>
  );
}

function CircuitDiagram() {
  return (
    <svg viewBox="0 0 720 360" role="img" aria-label="Simple circuit with battery, switch, resistor, ammeter and voltmeter" className="h-auto w-full">
      <g fill="none" stroke={ink} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        <path d="M110 90H220" />
        <path d="M280 90H390" />
        <path d="M490 90H610V172" />
        <path d="M610 208V280H110V210" />
        <path d="M110 160V90" />
      </g>

      <g stroke={ink} strokeLinecap="round">
        <path d="M84 168h52" strokeWidth="3.2" />
        <path d="M94 181h32" strokeWidth="5.4" />
        <path d="M84 194h52" strokeWidth="3.2" />
        <path d="M94 207h32" strokeWidth="5.4" />
      </g>
      <text x="70" y="166" textAnchor="end" fontSize="13" fontWeight="700" fill={ink}>
        +
      </text>
      <text x="70" y="216" textAnchor="end" fontSize="13" fontWeight="700" fill={ink}>
        −
      </text>

      <circle cx="220" cy="90" r="4" fill={ink} />
      <circle cx="280" cy="90" r="4" fill={ink} />
      <path d="M220 90l52-26" fill="none" stroke={ink} strokeWidth="3.4" strokeLinecap="round" />

      <g fill="none" stroke={ink} strokeWidth="3" strokeLinejoin="round">
        <path d="M390 90l10-14 13 28 13-28 13 28 13-28 13 28 10-14H490" />
      </g>

      <g fill="none" stroke={ink} strokeWidth="2.4" strokeLinecap="round">
        <path d="M390 90v50h52" />
        <path d="M478 140h12v-50" />
      </g>
      <circle cx="460" cy="140" r="18" fill={paper} stroke={ink} strokeWidth="2.6" />
      <text x="460" y="146" textAnchor="middle" fontSize="16" fontWeight="700" fill={ink}>
        V
      </text>
      <circle cx="390" cy="90" r="3.4" fill={ink} />
      <circle cx="490" cy="90" r="3.4" fill={ink} />

      <circle cx="610" cy="190" r="19" fill={paper} stroke={ink} strokeWidth="2.6" />
      <text x="610" y="196" textAnchor="middle" fontSize="16" fontWeight="700" fill={ink}>
        A
      </text>

      <g fill={ink}>
        <path d="M322 84l17 6-17 6z" />
        <path d="M604 236l6 17 6-17z" />
        <path d="M392 274l-17 6 17 6z" />
      </g>

      <g fontSize="13" fontWeight="700" fill={ink}>
        <text x="20" y="174">Battery</text>
        <text x="20" y="191" fontSize="11" fontWeight="500" opacity="0.65">
          (voltage V)
        </text>
        <text x="250" y="46" textAnchor="middle">
          Switch S
        </text>
        <text x="440" y="52" textAnchor="middle">
          Resistor R
        </text>
        <text x="460" y="174" textAnchor="middle">
          Voltmeter
        </text>
        <text x="460" y="190" textAnchor="middle" fontSize="10" fontWeight="500" opacity="0.65">
          parallel across R
        </text>
        <text x="642" y="186">
          Ammeter
        </text>
        <text x="642" y="202" fontSize="10" fontWeight="500" opacity="0.65">
          in series
        </text>
        <text x="335" y="76" fontSize="12">
          I
        </text>
        <text x="624" y="256" fontSize="12">
          I
        </text>
        <text x="360" y="300" fontSize="12">
          I
        </text>
      </g>
    </svg>
  );
}

function ParabolaDiagram() {
  return (
    <svg viewBox="0 0 720 420" role="img" aria-label="Parabola graph showing two roots, vertex and axis of symmetry" className="h-auto w-full">
      <g stroke={ink} strokeWidth="1" opacity="0.08">
        <path d="M220 80H660M220 140H660M220 200H660M220 260H660M220 380H660" />
        <path d="M280 40V380M360 40V380M440 40V380M520 40V380M600 40V380" />
      </g>

      <g stroke={ink} strokeWidth="2.4" strokeLinecap="round">
        <path d="M220 320H670" />
        <path d="M220 320V40" />
      </g>
      <path d="M670 320l-12-6v12z" fill={ink} />
      <path d="M220 40l-6 12h12z" fill={ink} />
      <text x="682" y="325" fontSize="14" fontWeight="700" fill={ink}>
        x
      </text>
      <text x="220" y="28" textAnchor="middle" fontSize="14" fontWeight="700" fill={ink}>
        y
      </text>

      <path d="M400 56V382" stroke={ink} strokeWidth="1.6" strokeDasharray="6 6" opacity="0.45" />
      <text x="410" y="66" fontSize="11" fontWeight="600" fill={ink} opacity="0.6">
        axis of symmetry x = −b/2a
      </text>

      <path
        d="M210 120C280 340 330 350 400 345C470 350 520 340 590 120"
        fill="none"
        stroke={ink}
        strokeWidth="3.4"
        strokeLinecap="round"
      />

      <circle cx="302" cy="320" r="5.5" fill={berry} stroke={ink} strokeWidth="2" />
      <circle cx="498" cy="320" r="5.5" fill={berry} stroke={ink} strokeWidth="2" />
      <circle cx="400" cy="345" r="5.5" fill={mint} stroke={ink} strokeWidth="2" />

      <g fontSize="13" fontWeight="700" fill={ink}>
        <text x="302" y="344" textAnchor="middle">
          x₁
        </text>
        <text x="498" y="344" textAnchor="middle">
          x₂
        </text>
        <text x="400" y="378" textAnchor="middle" fontSize="11" fontWeight="600" opacity="0.65">
          roots: y = 0
        </text>
        <text x="416" y="338" fontSize="12">
          Vertex
        </text>
        <text x="416" y="353" fontSize="10" fontWeight="500" opacity="0.6">
          (−b/2a, −D/4a)
        </text>
        <text x="40" y="52" fontSize="18">
          y = ax² + bx + c
        </text>
        <text x="40" y="74" fontSize="11" fontWeight="600" opacity="0.65">
          a &gt; 0 → opens upward
        </text>
        <text x="40" y="96" fontSize="11" fontWeight="600" opacity="0.65">
          D = b² − 4ac &gt; 0 → two real roots
        </text>
      </g>
    </svg>
  );
}

const cellLegend: [string, string][] = [
  ["Cell membrane", "controls what enters and leaves"],
  ["Cytoplasm", "jelly-like medium for organelles"],
  ["Nucleus", "control centre of the cell"],
  ["Nucleolus", "makes ribosomal RNA"],
  ["Nuclear envelope", "double membrane around nucleus"],
  ["Rough ER", "studded with ribosomes"],
  ["Smooth ER", "lipid and detox work"],
  ["Mitochondrion", "ATP energy factory"],
  ["Golgi apparatus", "packages and ships proteins"],
  ["Lysosome", "digests waste with enzymes"],
  ["Centrosome", "helps cell division"],
  ["Ribosome", "protein synthesis site"],
];

const circuitChips = ["V = IR", "Series: R = R₁ + R₂", "Parallel: 1/R = 1/R₁ + 1/R₂", "P = VI = I²R"];
const quadraticChips = ["D > 0 → two roots", "D = 0 → equal roots", "D < 0 → no real roots"];

export function ChapterDiagram({ subject, chapter, className }: Props) {
  const kind = diagramFor(subject, chapter);
  if (!kind) return null;

  return (
    <figure
      className={cn(
        "notebook-page relative overflow-hidden rounded-[1.5rem] border-2 border-ink/20 p-4 sm:p-5",
        className,
      )}
    >
      <div className="pointer-events-none absolute inset-0 notebook-lines opacity-30" aria-hidden />
      <div className="relative flex flex-wrap items-center justify-between gap-2">
        <p className="mono-label flex items-center gap-1.5 text-ink/50">📐 Fig 1.2 · Labelled diagram</p>
        <span className="rounded-full border-2 border-ink/20 bg-paper/70 px-2 py-0.5 text-[9px] font-semibold text-ink/50">
          in-house SVG · not to scale
        </span>
      </div>

      <div className="relative mt-3 overflow-x-auto rounded-2xl border-2 border-ink/15 bg-[#fffdf6] p-2 sm:p-3">
        <div className="min-w-[620px]">
          {kind === "cell" ? <CellDiagram /> : kind === "circuit" ? <CircuitDiagram /> : <ParabolaDiagram />}
        </div>
      </div>

      {kind === "cell" ? (
        <ul className="relative mt-3 grid gap-1.5 sm:grid-cols-2 lg:grid-cols-3">
          {cellLegend.map(([name, detail], index) => (
            <li key={name} className="flex items-start gap-2 rounded-lg border border-ink/10 bg-white/60 px-2 py-1.5">
              <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border-2 border-ink bg-paper text-[9px] font-bold text-ink">
                {index + 1}
              </span>
              <span className="min-w-0">
                <span className="block text-[11px] font-semibold leading-tight text-ink/80">{name}</span>
                <span className="block text-[10px] leading-snug text-ink/50">{detail}</span>
              </span>
            </li>
          ))}
        </ul>
      ) : null}

      {kind === "circuit" || kind === "parabola" ? (
        <div className="relative mt-3 flex flex-wrap gap-1.5">
          {(kind === "circuit" ? circuitChips : quadraticChips).map((chip, index) => (
            <span
              key={chip}
              className={cn(
                "rounded-full border-2 border-ink/20 px-2.5 py-1 text-[10px] font-semibold text-ink/70",
                index === 0 ? "bg-butter/50" : "bg-paper/70",
              )}
            >
              {chip}
            </span>
          ))}
        </div>
      ) : null}

      <figcaption className="relative mt-3 flex items-start gap-1.5 text-[10px] leading-relaxed text-ink/50">
        {kind === "cell"
          ? "Animal cell cross-section. Numbers match the legend; plant cells also have a cell wall, chloroplasts and a large vacuole."
          : kind === "circuit"
            ? "Conventional current flows from the + terminal through the external circuit. Ammeter goes in series; voltmeter goes parallel across the resistor."
            : "Sketch of y = ax² + bx + c with a > 0. Roots are where the curve cuts the x-axis; the vertex lies on the axis of symmetry."}
      </figcaption>
    </figure>
  );
}
