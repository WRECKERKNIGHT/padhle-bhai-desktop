"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ShieldCheck, X } from "lucide-react";
import { useEffect } from "react";

type PermissionDialogProps = {
  open: boolean;
  title: string;
  body: string;
  bullets: string[];
  confirmLabel: string;
  busy?: boolean;
  onConfirm: () => void;
  onClose: () => void;
};

export function PermissionDialog({
  open,
  title,
  body,
  bullets,
  confirmLabel,
  busy,
  onConfirm,
  onClose,
}: PermissionDialogProps) {
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open ? (
        <div className="fixed inset-0 z-[80] grid place-items-end p-4 sm:place-items-center">
          <motion.button
            type="button"
            aria-label="Close permission details"
            onClick={onClose}
            className="absolute inset-0 bg-ink/80 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.16 }}
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="permission-dialog-title"
            className="relative w-full max-w-md rounded-[1.75rem] border border-line bg-ink-2 p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] shadow-2xl"
            initial={{ opacity: 0, y: reduceMotion ? 0 : 24, scale: reduceMotion ? 1 : 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: reduceMotion ? 0 : 16, scale: reduceMotion ? 1 : 0.98 }}
            transition={{ duration: reduceMotion ? 0 : 0.2 }}
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full border border-line text-paper/45 transition hover:text-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime"
            >
              <X className="h-4 w-4" />
            </button>

            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-lime/15 text-lime">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <h2 id="permission-dialog-title" className="display mt-4 text-2xl">
              {title}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-paper/55">{body}</p>
            <ul className="mt-4 space-y-2">
              {bullets.map((bullet) => (
                <li key={bullet} className="flex gap-2 text-xs leading-relaxed text-paper/60">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-lime" />
                  {bullet}
                </li>
              ))}
            </ul>
            <button
              type="button"
              onClick={onConfirm}
              disabled={busy}
              className="mt-5 h-11 w-full rounded-full bg-lime text-sm font-semibold text-ink transition hover:bg-lime/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime focus-visible:ring-offset-2 focus-visible:ring-offset-ink disabled:cursor-not-allowed disabled:opacity-60"
            >
              {busy ? "Opening..." : confirmLabel}
            </button>
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
