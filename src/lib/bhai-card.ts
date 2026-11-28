import type { PetColor, PetKind } from "./types";

export type BhaiCardInput = {
  petName: string;
  studentName: string;
  exam: string;
  level: string;
  petKind: PetKind;
  petColor: PetColor;
  streak: number;
  xp: number;
  focusMinutes: number;
  lectures: number;
  quizCorrect: number;
  bond: number;
  topSubject: string;
};

const palettes: Record<PetColor, { body: string; shade: string; label: string }> = {
  lime: { body: "#D7FF3E", shade: "#B4DC1F", label: "Acid lime" },
  tangerine: { body: "#FF7A45", shade: "#EE5A22", label: "Tangerine" },
  butter: { body: "#FFD84D", shade: "#EDC124", label: "Butter" },
};

const ink = "#0B0B0C";
const paper = "#F2EDE4";

function escapeXml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function compact(value: number) {
  if (value >= 100000) return `${(value / 100000).toFixed(1)}L`;
  if (value >= 1000) return `${(value / 1000).toFixed(1)}k`;
  return String(value);
}

function petBodySvg(kind: PetKind, body: string, shade: string) {
  if (kind === "bot") {
    return `
      <rect x="54" y="58" width="92" height="102" rx="28" fill="${body}" stroke="${ink}" stroke-width="6"/>
      <rect x="66" y="78" width="68" height="52" rx="16" fill="${paper}" opacity="0.16"/>
      <circle cx="49" cy="102" r="5" fill="${shade}" stroke="${ink}" stroke-width="3"/>
      <circle cx="151" cy="102" r="5" fill="${shade}" stroke="${ink}" stroke-width="3"/>`;
  }
  if (kind === "ghost") {
    return `<path d="M52 146V92c0-31 21-52 48-52s48 21 48 52v54l-12-8-12 8-12-8-12 8-12-8-12 8-12-8-12 8Z" fill="${body}" stroke="${ink}" stroke-width="6" stroke-linejoin="round"/>`;
  }
  if (kind === "sprout") {
    return `
      <circle cx="100" cy="116" r="56" fill="${body}" stroke="${ink}" stroke-width="6"/>
      <path d="M100 60V38" stroke="${ink}" stroke-width="5" stroke-linecap="round"/>
      <path d="M100 42c-18 0-28-12-26-26 16-1 27 10 26 26Z" fill="${shade}" stroke="${ink}" stroke-width="4" stroke-linejoin="round"/>
      <path d="M100 44c15-3 24-15 21-27-14 1-22 12-21 27Z" fill="${body}" stroke="${ink}" stroke-width="4" stroke-linejoin="round"/>`;
  }
  if (kind === "comet") {
    return `
      <path d="M62 96 20 64l24 42-28 2 42 20" fill="${shade}" stroke="${ink}" stroke-width="5" stroke-linejoin="round"/>
      <ellipse cx="106" cy="116" rx="50" ry="56" fill="${body}" stroke="${ink}" stroke-width="6"/>`;
  }
  if (kind === "star") {
    return `<path d="M100 42l17 38 42 4-31 27 10 41-38-21-38 21 10-41-31-27 42-4Z" fill="${body}" stroke="${ink}" stroke-width="6" stroke-linejoin="round"/>`;
  }
  return `<path d="M100 44c30 0 52 18 56 46 3 22-5 42-10 58-5 16-22 28-46 28s-41-12-46-28c-5-16-13-36-10-58 4-28 26-46 56-46Z" fill="${body}" stroke="${ink}" stroke-width="6" stroke-linejoin="round"/>`;
}

export function buildBhaiCardSvg(input: BhaiCardInput) {
  const palette = palettes[input.petColor];
  const name = escapeXml(input.petName || "Bhai");
  const student = escapeXml(input.studentName || "Bhai");
  const exam = escapeXml(input.exam.toUpperCase());
  const level = escapeXml(input.level);
  const topSubject = escapeXml(input.topSubject);
  const date = new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
  const accessory =
    input.streak >= 7
      ? `<ellipse cx="100" cy="26" rx="28" ry="8" fill="none" stroke="#FFD84D" stroke-width="5"/>`
      : input.focusMinutes >= 50
        ? `<g fill="none" stroke="${ink}" stroke-width="5" stroke-linecap="round"><path d="M57 100c-2-34 16-56 43-56s45 22 43 56"/><rect x="47" y="94" width="17" height="30" rx="8" fill="${paper}"/><rect x="136" y="94" width="17" height="30" rx="8" fill="${paper}"/></g>`
        : "";

  const stats = [
    { label: "STREAK", value: `${input.streak} day` },
    { label: "XP", value: compact(input.xp) },
    { label: "FOCUS", value: `${compact(input.focusMinutes)} min` },
    { label: "LECTURES", value: String(input.lectures) },
  ];

  const statSvg = stats
    .map((stat, index) => {
      const x = index * 228;
      return `<g transform="translate(${x} 0)">
        <rect width="208" height="150" rx="26" fill="#15161A" stroke="#2A2B2F" stroke-width="2"/>
        <text x="22" y="44" fill="#77787D" font-family="Arial, Helvetica, sans-serif" font-size="18" letter-spacing="3">${stat.label}</text>
        <text x="22" y="102" fill="${index === 0 ? palette.body : paper}" font-family="Arial, Helvetica, sans-serif" font-size="40" font-weight="700">${stat.value}</text>
      </g>`;
    })
    .join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350" viewBox="0 0 1080 1350" role="img" aria-label="${name} Bhai Card">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#111214"/>
      <stop offset="1" stop-color="#070708"/>
    </linearGradient>
    <radialGradient id="glow" cx="50%" cy="38%" r="55%">
      <stop offset="0" stop-color="${palette.body}" stop-opacity="0.22"/>
      <stop offset="1" stop-color="${palette.body}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="1080" height="1350" fill="url(#bg)"/>
  <rect width="1080" height="1350" fill="url(#glow)"/>
  <rect x="34" y="34" width="1012" height="1282" rx="42" fill="none" stroke="#2A2B2F" stroke-width="2"/>

  <circle cx="86" cy="94" r="9" fill="${palette.body}"/>
  <text x="110" y="103" fill="${paper}" font-family="Arial, Helvetica, sans-serif" font-size="30" font-weight="700" letter-spacing="7">PADHLE MITTAR</text>
  <text x="994" y="101" fill="#7A7B80" font-family="Arial, Helvetica, sans-serif" font-size="22" text-anchor="end" letter-spacing="3">MITTAR CARD</text>

  <text x="540" y="196" fill="#8A8B90" font-family="Arial, Helvetica, sans-serif" font-size="22" text-anchor="middle" letter-spacing="6">${exam} · ${level.toUpperCase()}</text>

  <g transform="translate(340 226) scale(2)">
    ${accessory}
    <ellipse cx="100" cy="184" rx="52" ry="7" fill="${ink}" opacity="0.2"/>
    ${input.petKind === "ghost" ? "" : `<ellipse cx="76" cy="168" rx="18" ry="9" fill="${palette.shade}" stroke="${ink}" stroke-width="6"/><ellipse cx="124" cy="168" rx="18" ry="9" fill="${palette.shade}" stroke="${ink}" stroke-width="6"/>`}
    ${petBodySvg(input.petKind, palette.body, palette.shade)}
    <ellipse cx="78" cy="68" rx="15" ry="8" fill="${paper}" opacity="0.42" transform="rotate(-28 78 68)"/>
    <g fill="none" stroke="${ink}" stroke-width="7" stroke-linecap="round">
      <path d="M50 116c-13 3-20 12-17 22"/>
      <path d="M150 116c13 3 20 12 17 22"/>
    </g>
    <ellipse cx="80" cy="96" rx="7" ry="9" fill="${ink}"/>
    <ellipse cx="120" cy="96" rx="7" ry="9" fill="${ink}"/>
    <circle cx="82" cy="93" r="2.2" fill="${paper}"/>
    <circle cx="122" cy="93" r="2.2" fill="${paper}"/>
    <path d="M84 117q16 18 32 0" fill="none" stroke="${ink}" stroke-width="6" stroke-linecap="round"/>
  </g>

  <text x="540" y="716" fill="${paper}" font-family="Arial, Helvetica, sans-serif" font-size="58" font-weight="700" text-anchor="middle">${name}</text>
  <text x="540" y="762" fill="#8A8B90" font-family="Arial, Helvetica, sans-serif" font-size="24" text-anchor="middle">${student} · bond ${input.bond}</text>

  <g transform="translate(86 824)">
    ${statSvg}
  </g>

  <g transform="translate(86 1010)">
    <rect width="908" height="108" rx="24" fill="${palette.body}" opacity="0.09" stroke="${palette.body}" stroke-opacity="0.28" stroke-width="2"/>
    <text x="28" y="44" fill="#77787D" font-family="Arial, Helvetica, sans-serif" font-size="18" letter-spacing="3">BREAK QUIZ WINS</text>
    <text x="28" y="82" fill="${paper}" font-family="Arial, Helvetica, sans-serif" font-size="30" font-weight="700">${input.quizCorrect} correct</text>
    <text x="880" y="44" fill="#77787D" font-family="Arial, Helvetica, sans-serif" font-size="18" text-anchor="end" letter-spacing="3">TOP SUBJECT</text>
    <text x="880" y="82" fill="${palette.body}" font-family="Arial, Helvetica, sans-serif" font-size="30" font-weight="700" text-anchor="end">${topSubject}</text>
  </g>

  <text x="86" y="1198" fill="${paper}" font-family="Arial, Helvetica, sans-serif" font-size="30" font-style="italic">“Phone neeche. Kaam upar.”</text>
  <text x="86" y="1248" fill="#77787D" font-family="Arial, Helvetica, sans-serif" font-size="20">Generated ${escapeXml(date)} · ${palette.label} · ${input.petKind}</text>
  <text x="994" y="1248" fill="${palette.body}" font-family="Arial, Helvetica, sans-serif" font-size="20" font-weight="700" text-anchor="end">padhlebhai.app</text>
</svg>`;
}

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Card image failed to load."));
    image.src = src;
  });
}

function triggerDownload(href: string, filename: string) {
  const link = document.createElement("a");
  link.href = href;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
}

export async function downloadBhaiCard(input: BhaiCardInput) {
  const svg = buildBhaiCardSvg(input);
  const safeName = (input.petName || "bhai").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "bhai";
  const svgBlob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
  const svgUrl = URL.createObjectURL(svgBlob);

  try {
    const image = await loadImage(svgUrl);
    const canvas = document.createElement("canvas");
    canvas.width = 1080;
    canvas.height = 1350;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Canvas unavailable.");
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    const png = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
    if (!png) throw new Error("PNG export failed.");
    const pngUrl = URL.createObjectURL(png);
    triggerDownload(pngUrl, `${safeName}-bhai-card.png`);
    window.setTimeout(() => URL.revokeObjectURL(pngUrl), 2000);
  } catch {
    triggerDownload(svgUrl, `${safeName}-bhai-card.svg`);
  } finally {
    window.setTimeout(() => URL.revokeObjectURL(svgUrl), 2000);
  }
}
