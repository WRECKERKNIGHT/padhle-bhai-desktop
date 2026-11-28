import { Capacitor } from "@capacitor/core";

export function isNativeApp() {
  return typeof window !== "undefined" && Capacitor.isNativePlatform();
}

export function nativePlatform() {
  return isNativeApp() ? Capacitor.getPlatform() : "web";
}
