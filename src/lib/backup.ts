import { applySnapshot, snapshotFromStore, type ProgressSnapshot } from "./sync";

export function exportProgressBackup() {
  const payload = {
    app: "padhle-bhai",
    version: 1,
    exportedAt: new Date().toISOString(),
    progress: snapshotFromStore(),
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `padhle-bhai-backup-${new Date().toLocaleDateString("en-CA")}.json`;
  link.click();
  URL.revokeObjectURL(url);
}

export async function importProgressBackup(file: File) {
  if (file.size > 8 * 1024 * 1024) throw new Error("Backup file is too large.");
  const text = await file.text();
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error("That file is not valid JSON.");
  }
  if (!parsed || typeof parsed !== "object") throw new Error("Backup file is empty.");
  const record = parsed as Record<string, unknown>;
  const progress = (record.progress ?? record) as Partial<ProgressSnapshot>;
  if (!progress || typeof progress !== "object") throw new Error("Backup does not contain progress data.");
  if (!Array.isArray(progress.mistakes) && !progress.profile) {
    throw new Error("This does not look like a PADHLE MITTAR backup.");
  }
  applySnapshot(progress, progress.profile ?? null);
  return progress;
}
