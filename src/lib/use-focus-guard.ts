"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { RefObject } from "react";

type FocusGuardOptions = {
  active: boolean;
  shellRef: RefObject<HTMLElement | null>;
  onViolation?: (reason: string, count: number) => void;
};

const DEV_KEYS = new Set(["F11", "F12"]);

function isDevShortcut(event: KeyboardEvent) {
  const key = event.key.toLowerCase();
  if (DEV_KEYS.has(event.key)) return true;
  if (!event.ctrlKey && !event.metaKey) return false;
  return ["u", "i", "j", "c", "s", "p"].includes(key);
}

export function useFocusGuard({ active, shellRef, onViolation }: FocusGuardOptions) {
  const [violations, setViolations] = useState(0);
  const [warning, setWarning] = useState<string | null>(null);
  const [reenterNeeded, setReenterNeeded] = useState(false);

  const activeRef = useRef(active);
  const onViolationRef = useRef(onViolation);
  const violationsRef = useRef(0);
  const armedRef = useRef(false);
  const lastViolationRef = useRef(0);
  const warningTimerRef = useRef<number | null>(null);

  useEffect(() => {
    activeRef.current = active;
  }, [active]);

  useEffect(() => {
    onViolationRef.current = onViolation;
  }, [onViolation]);

  const showWarning = useCallback((message: string) => {
    setWarning(message);
    if (warningTimerRef.current !== null) window.clearTimeout(warningTimerRef.current);
    warningTimerRef.current = window.setTimeout(() => setWarning(null), 5000);
  }, []);

  const relock = useCallback(async () => {
    window.focus();
    try {
      await shellRef.current?.requestFullscreen?.();
      armedRef.current = Boolean(document.fullscreenElement);
      setReenterNeeded(!document.fullscreenElement);
    } catch {
      armedRef.current = false;
      setReenterNeeded(true);
    }
  }, [shellRef]);

  const registerViolation = useCallback(
    (reason: string) => {
      if (!activeRef.current) return;
      const now = Date.now();
      if (now - lastViolationRef.current < 1500) return;
      lastViolationRef.current = now;
      violationsRef.current += 1;
      const count = violationsRef.current;
      setViolations(count);
      showWarning(`${reason}. Wapas aa gaya — timer chal raha hai.`);
      onViolationRef.current?.(reason, count);
      void relock();
    },
    [relock, showWarning],
  );

  const resetGuard = useCallback(() => {
    violationsRef.current = 0;
    armedRef.current = false;
    lastViolationRef.current = 0;
    setViolations(0);
    setWarning(null);
    setReenterNeeded(false);
    if (warningTimerRef.current !== null) window.clearTimeout(warningTimerRef.current);
  }, []);

  useEffect(() => {
    if (!active) return;

    function onVisibility() {
      if (document.visibilityState === "hidden") registerViolation("Tab chhoda");
      else void relock();
    }

    function onFullscreenChange() {
      if (!document.fullscreenElement && armedRef.current) {
        armedRef.current = false;
        registerViolation("Fullscreen chhoda");
      }
    }

    function onBlur() {
      if (!document.hasFocus()) registerViolation("Screen chhoda");
    }

    function onKeyDown(event: KeyboardEvent) {
      if (!isDevShortcut(event)) return;
      event.preventDefault();
      registerViolation("Developer shortcut chhoda");
    }

    function onBeforeUnload(event: BeforeUnloadEvent) {
      event.preventDefault();
      event.returnValue = "";
    }

    document.addEventListener("visibilitychange", onVisibility);
    document.addEventListener("fullscreenchange", onFullscreenChange);
    window.addEventListener("blur", onBlur);
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      document.removeEventListener("fullscreenchange", onFullscreenChange);
      window.removeEventListener("blur", onBlur);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("beforeunload", onBeforeUnload);
    };
  }, [active, registerViolation, relock]);

  useEffect(() => {
    return () => {
      if (warningTimerRef.current !== null) window.clearTimeout(warningTimerRef.current);
    };
  }, []);

  return {
    violations,
    warning,
    reenterNeeded,
    relock,
    registerViolation,
    resetGuard,
    clearWarning: () => setWarning(null),
  };
}
