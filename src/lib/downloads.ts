const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim() || "https://padhle-bhai-three.vercel.app";
const macReleaseBase = "https://github.com/WRECKERKNIGHT/padhle-bhai-desktop/releases/download/v2.0.2";

export const apkDownloadUrl =
  process.env.NEXT_PUBLIC_APK_DOWNLOAD_URL?.trim() || "/downloads/padhle-bhai-v2.0.2-native-debug.apk";

export const webAppUrl = `${siteUrl}/start`;

export const macAppleSiliconDmgUrl =
  process.env.NEXT_PUBLIC_MACOS_AARCH64_DMG_URL?.trim() ||
  `${macReleaseBase}/Padhle.Bhai.Desk_2.0.2_aarch64.dmg`;

export const macAppleSiliconChecksumUrl =
  process.env.NEXT_PUBLIC_MACOS_AARCH64_CHECKSUM_URL?.trim() ||
  `${macReleaseBase}/Padhle.Bhai.Desk_2.0.2_aarch64.dmg.sha256`;

export const macIntelDmgUrl =
  process.env.NEXT_PUBLIC_MACOS_X64_DMG_URL?.trim() ||
  `${macReleaseBase}/Padhle.Bhai.Desk_2.0.2_x64.dmg`;

export const macIntelChecksumUrl =
  process.env.NEXT_PUBLIC_MACOS_X64_CHECKSUM_URL?.trim() ||
  `${macReleaseBase}/Padhle.Bhai.Desk_2.0.2_x64.dmg.sha256`;

export const studyPacksManifestUrl = `${siteUrl}/downloads/study-packs/manifest.json`;

export type InstallVersion = {
  id: string;
  platform: string;
  title: string;
  version: string;
  href: string;
  filename?: string;
  checksumHref?: string;
  note: string;
  detail: string;
};

export const installVersions: InstallVersion[] = [
  {
    id: "web",
    platform: "Browser / PWA",
    title: "Web desk",
    version: "2.0.3 live",
    href: webAppUrl,
    note: "No install needed",
    detail: "Use this on any phone, tablet or computer with a browser. It is the live web version and needs no install; Add to Home Screen keeps it beside your apps.",
  },
  {
    id: "android",
    platform: "Android",
    title: "Native Android app",
    version: "2.0.2",
    href: apkDownloadUrl,
    filename: "padhle-bhai-v2.0.2-native-debug.apk",
    note: "Native shell · debug-signed",
    detail: "Use this on Android 7.0+ phones and tablets. This is the v2.0.2 native APK, debug-signed; allow unknown apps for your file manager when installing.",
  },
  {
    id: "macos-arm",
    platform: "macOS · Apple Silicon",
    title: "Padhle Mittar Desk",
    version: "2.0.2 · M1/M2/M3/M4",
    href: macAppleSiliconDmgUrl,
    filename: "Padhle.Bhai.Desk_2.0.2_aarch64.dmg",
    checksumHref: macAppleSiliconChecksumUrl,
    note: "Tauri native app · DMG",
    detail: "Use this on Apple silicon Macs (M1/M2/M3/M4). This is the v2.0.2 aarch64 DMG; Intel Macs should use the x64 build. Right-click the app and choose Open the first time.",
  },
  {
    id: "macos-intel",
    platform: "macOS · Intel",
    title: "Padhle Mittar Desk",
    version: "2.0.2 · Intel",
    href: macIntelDmgUrl,
    filename: "Padhle.Bhai.Desk_2.0.2_x64.dmg",
    checksumHref: macIntelChecksumUrl,
    note: "Tauri native app · DMG",
    detail: "Use this on Intel Macs. This is the v2.0.2 x64 DMG; Apple silicon Macs should use the aarch64 build. Right-click the app and choose Open the first time.",
  },
];

export const studyPackDownloads = [
  { filename: "01-planner-guide.pdf", title: "Planner guide", note: "How to start, pace and track chapters" },
  { filename: "02-exam-pattern-cards.pdf", title: "Exam pattern cards", note: "Pattern and marking schemes with source labels" },
  { filename: "03-physics-formulas.pdf", title: "Physics formulas", note: "Standard school-level formulas" },
  { filename: "04-mathematics-formulas.pdf", title: "Mathematics formulas", note: "Identities and standard results" },
  { filename: "05-chemistry-formulas.pdf", title: "Chemistry formulas", note: "Reactions and standard relations" },
  { filename: "06-biology-quick-revision.pdf", title: "Biology quick revision", note: "Chapter-wise recall sheet" },
  {
    filename: "07-pyq-style-practice.pdf",
    title: "PYQ-style practice",
    note: "44 original questions; not actual past papers",
  },
].map((pack) => ({ ...pack, href: `${siteUrl}/downloads/study-packs/${pack.filename}` }));
