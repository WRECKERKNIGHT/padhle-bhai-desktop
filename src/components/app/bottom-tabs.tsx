"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { X } from "lucide-react";
import { activeNavHref, moreNav, primaryNav, visibleNavItems } from "@/lib/nav";
import { useStore } from "@/lib/store";
import { useMounted } from "@/lib/use-mounted";
import { cn } from "@/lib/utils";

const primary = primaryNav.map((item) =>
  item.href === "/app"
    ? { ...item, label: "Desk" }
    : item.href === "/app/chat"
      ? { ...item, label: "Chat" }
      : item.href === "/app/profile"
        ? { ...item, label: "Profile" }
        : item,
);

export function BottomTabs() {
  const pathname = usePathname();
  const mounted = useMounted();
  const profile = useStore((state) => state.profile);
  const more = visibleNavItems(moreNav, profile?.exam, mounted);
  const [open, setOpen] = useState(false);
  const activeHref = activeNavHref(pathname, [...primaryNav, ...more].map((item) => item.href));
  const moreActive = activeHref !== null && more.some((item) => item.href === activeHref);

  function isActive(href: string) {
    return href === activeHref;
  }

  return (
    <>
      {open ? (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="More sections">
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setOpen(false)}
            className="absolute inset-0 bg-ink/70 backdrop-blur-sm"
          />
          <div className="absolute inset-x-0 bottom-0 max-h-[82dvh] overflow-y-auto rounded-t-[1.75rem] border-t border-line bg-ink-2 px-4 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-3">
            <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-paper/15" />
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold">Everything else</p>
              <button type="button" onClick={() => setOpen(false)} aria-label="Close" className="text-paper/40">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-4 grid grid-cols-3 gap-2">
              {more.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className={cn(
                      "flex flex-col items-center gap-2 rounded-2xl border px-2 py-3 text-center text-[10px] font-medium transition",
                      active ? "border-lime bg-lime/10 text-lime" : "border-line text-paper/55",
                    )}
                  >
                    <Icon className="h-5 w-5" strokeWidth={active ? 2.4 : 1.8} />
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      ) : null}

      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-ink pb-[env(safe-area-inset-bottom)] lg:hidden">
        <ul className="grid grid-cols-6">
          {primary.map((item) => {
            const active = isActive(item.href);
            const Icon = item.icon;
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={cn(
                    "flex flex-col items-center gap-1 py-2.5 text-[10px] font-medium transition",
                    active ? "text-lime" : "text-paper/40",
                  )}
                  aria-current={active ? "page" : undefined}
                >
                  <Icon className="h-5 w-5" strokeWidth={active ? 2.4 : 1.8} />
                  {item.label}
                </Link>
              </li>
            );
          })}
          <li>
            <button
              type="button"
              onClick={() => setOpen(true)}
              className={cn(
                "flex w-full flex-col items-center gap-1 py-2.5 text-[10px] font-medium transition",
                moreActive || open ? "text-lime" : "text-paper/40",
              )}
              aria-expanded={open}
            >
              <span className="grid h-5 w-5 place-items-center">
                <span className="grid grid-cols-2 gap-0.5">
                  <span className="h-1.5 w-1.5 rounded-[2px] bg-current" />
                  <span className="h-1.5 w-1.5 rounded-[2px] bg-current" />
                  <span className="h-1.5 w-1.5 rounded-[2px] bg-current" />
                  <span className="h-1.5 w-1.5 rounded-[2px] bg-current" />
                </span>
              </span>
              More
            </button>
          </li>
        </ul>
      </nav>
    </>
  );
}
