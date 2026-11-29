import { Capacitor } from "@capacitor/core";

export function isTauriDesktop() {
  return typeof window !== "undefined" && "__TAURI_INTERNALS__" in window;
}

export function isCapacitorNative() {
  return typeof window !== "undefined" && Capacitor.isNativePlatform();
}

export function isNativeApp() {
  return isTauriDesktop() || isCapacitorNative();
}

export function nativePlatform() {
  if (isTauriDesktop()) return "desktop";
  return isCapacitorNative() ? Capacitor.getPlatform() : "web";
}
