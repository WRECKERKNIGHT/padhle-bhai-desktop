export const APP_VERSION = process.env.NEXT_PUBLIC_APP_VERSION?.trim() || "2.0.18";

export const RELEASE_REPO =
  process.env.NEXT_PUBLIC_RELEASE_REPO?.trim() || "WRECKERKNIGHT/padhle-bhai-desktop";

export function versionParts(version: string) {
  return version
    .replace(/^v/i, "")
    .split(/[.+-]/)
    .map((part) => Number.parseInt(part, 10))
    .map((part) => (Number.isFinite(part) ? part : 0));
}

export function isNewerVersion(candidate: string, current: string) {
  const left = versionParts(candidate);
  const right = versionParts(current);
  const length = Math.max(left.length, right.length);
  for (let index = 0; index < length; index += 1) {
    const a = left[index] ?? 0;
    const b = right[index] ?? 0;
    if (a > b) return true;
    if (a < b) return false;
  }
  return false;
}
