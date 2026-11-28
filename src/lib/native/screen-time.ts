import { registerPlugin } from "@capacitor/core";
import { isNativeApp } from "./platform";

export type ScreenTimeApp = {
  packageName: string;
  label: string;
  minutes: number;
};

export type ScreenTimeResult = {
  totalMinutes: number;
  apps: ScreenTimeApp[];
};

type ScreenTimePlugin = {
  isAllowed(): Promise<{ allowed: boolean }>;
  openSettings(): Promise<void>;
  getUsage(options: { days: number }): Promise<ScreenTimeResult>;
};

let plugin: ScreenTimePlugin | null = null;

function getPlugin() {
  if (!plugin) plugin = registerPlugin<ScreenTimePlugin>("ScreenTime");
  return plugin;
}

export async function hasUsageAccess() {
  if (!isNativeApp()) return false;
  const result = await getPlugin().isAllowed();
  return result.allowed;
}

export async function openUsageAccessSettings() {
  if (!isNativeApp()) return;
  await getPlugin().openSettings();
}

export async function getScreenTime(days = 1) {
  if (!isNativeApp()) throw new Error("Screen time is available in the Android app.");
  return getPlugin().getUsage({ days });
}
