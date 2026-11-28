"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { Menu, X } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { Pet } from "@/components/pet/pet";
import { navGroups, visibleNavItems } from "@/lib/nav";
import { useStore } from "@/lib/store";
import { useMounted } from "@/lib/use-mounted";
import { cn } from "@/lib/utils";

export function MobileDrawer() {
  const pathname = usePathname();
  const mounted = useMounted();
  const profile = useStore((state) => state.profile);
  const streak = useStore((state) => state.streak);
  const reduceMotion = useReducedMotion();
  const [openPath, setOpenPath] = useState<string | null>(null);
  const open = openPath === pathname;
  const startX = useRef<number | null>(null);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpenPath(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  function onEdgeDown(event: ReactPointerEvent<HTMLDivElement>) {
    startX.current = event.clientX;
    event.currentTarget.setPointerCapture?.(event.pointerId);
  }

  function onEdgeMove(event: ReactPointerEvent<HTMLDivElement>) {
    if (startX.current === null) return;
    if (event.clientX - startX.current > 64) {
      startX.current = null;
      setOpenPath(pathname);
    }
  }

  function onEdgeUp() {
    startX.current = null;
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpenPath(pathname)}
        className="grid h-9 w-9 place-items-center rounded-xl border border-line bg-ink-2 text-paper/70 transition hover:border-lime/50 hover:text-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime lg:hidden"
        aria-label="Open all features"
        aria-expanded={open}
      >
        <Menu className="h-4 w-4" />
      </button>

      {!open ? (
        <div
          aria-hidden="true"
          className="fixed left-0 top-0 z-30 h-dvh w-6 touch-pan-y lg:hidden"
          onPointerDown={onEdgeDown}
          onPointerMove={onEdgeMove}
          onPointerUp={onEdgeUp}
          onPointerCancel={onEdgeUp}
        />
      ) : null}

      <AnimatePresence>
        {open ? (
          <div className="fixed inset-0 z-[70] lg:hidden">
            <motion.button
              type="button"
              aria-label="Close menu"
              onClick={() => setOpenPath(null)}
              className="absolute inset-0 bg-ink/80 backdrop-blur-sm"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reduceMotion ? 0 : 0.18 }}
            />
            <motion.aside
              role="dialog"
              aria-modal="true"
              aria-label="All features"
              className="absolute inset-y-0 left-0 flex w-[min(86vw,22rem)] flex-col border-r border-line bg-ink-2 pb-[env(safe-area-inset-bottom)]"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: reduceMotion ? 0 : 0.24, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="flex h-14 shrink-0 items-center justify-between border-b border-line px-4">
                <Logo markClassName="h-8 w-8" />
                <button
                  type="button"
                  onClick={() => setOpenPath(null)}
                  className="grid h-9 w-9 place-items-center rounded-xl border border-line text-paper/60 transition hover:border-paper/40 hover:text-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime"
                  aria-label="Close menu"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <nav className="flex-1 space-y-5 overflow-y-auto px-4 py-5" aria-label="All features">
                {navGroups.map((group) => (
                  <div key={group.label}>
                    <p className="mono-label px-2 text-paper/25">{group.label}</p>
                    <ul className="mt-2 space-y-0.5">
                      {visibleNavItems(group.items, profile?.exam, mounted).map((item) => {
                        const active =
                          item.href === "/app" ? pathname === "/app" : pathname.startsWith(item.href);
                        const Icon = item.icon;
                        return (
                          <li key={item.href}>
                            <Link
                              href={item.href}
                              onClick={() => setOpenPath(null)}
                              className={cn(
                                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition",
                                active
                                  ? "bg-lime font-semibold text-ink"
                                  : "text-paper/55 hover:bg-paper/5 hover:text-paper",
                              )}
                            >
                              <Icon className="h-4 w-4" strokeWidth={active ? 2.4 : 2} />
                              {item.label}
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ))}
              </nav>

              <Link
                href="/app/pet"
                onClick={() => setOpenPath(null)}
                className="m-4 flex items-center gap-3 rounded-2xl border border-line bg-ink px-3 py-2.5"
              >
                <Pet
                  mood={streak > 2 ? "happy" : "idle"}
                  color={profile?.petColor ?? "lime"}
                  size={42}
                  float={false}
                  name={profile?.petName ?? "Bhai"}
                />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold">
                    {mounted ? profile?.petName ?? "Bhai" : "Bhai"}
                  </span>
                  <span className="block truncate text-[11px] text-paper/40">
                    {mounted ? `${streak} day streak` : "day streak"}
                  </span>
                </span>
              </Link>
            </motion.aside>
          </div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
