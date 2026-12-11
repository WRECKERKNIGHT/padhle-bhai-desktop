"use client";

import { useEffect, useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";

const STORAGE_KEY = "padhle-reader-theme";
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY) listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

function getSnapshot() {
  return window.localStorage.getItem(STORAGE_KEY) === "dark" ? "dark" : "light";
}

function getServerSnapshot() {
  return "light";
}

function notify() {
  listeners.forEach((listener) => listener());
}

export function ReaderThemeToggle() {
  const theme = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const dark = theme === "dark";

  useEffect(() => {
    document.documentElement.dataset.readerTheme = theme;
  }, [theme]);

  function toggle() {
    window.localStorage.setItem(STORAGE_KEY, dark ? "light" : "dark");
    notify();
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={dark}
      aria-label={dark ? "Switch reader to light mode" : "Switch reader to dark mode"}
      className="inline-flex min-h-10 items-center gap-2 rounded-full border border-ink/15 px-3 text-[11px] font-semibold text-ink/60 transition hover:bg-ink hover:text-paper print-hide"
    >
      {dark ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
      {dark ? "Light" : "Dark"}
    </button>
  );
}
