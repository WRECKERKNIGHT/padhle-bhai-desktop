"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/brand/logo";
import { Pet } from "@/components/pet/pet";
import { activeNavHref, navGroups, visibleNavGroups } from "@/lib/nav";
import { useStore } from "@/lib/store";
import { useMounted } from "@/lib/use-mounted";
import { cn } from "@/lib/utils";
import { APP_VERSION } from "@/lib/version";

export function Sidebar() {
  const pathname = usePathname();
  const mounted = useMounted();
  const profile = useStore((state) => state.profile);
  const streak = useStore((state) => state.streak);
  const groups = visibleNavGroups(navGroups, profile?.exam, mounted);
  const activeHref = activeNavHref(pathname, groups.flatMap((group) => group.items.map((item) => item.href)));

  return (
    <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-r border-line bg-ink-2 px-4 py-5 lg:flex">
      <Link href="/" className="px-2" aria-label="PADHLE MITTAR home">
        <Logo />
      </Link>

      <nav className="mt-8 flex-1 space-y-7 overflow-y-auto overscroll-contain" aria-label="All features">
        {groups.map((group) => (
          <div key={group.label}>
            <p className="mono-label px-2 text-paper/25">{group.label}</p>
            <ul className="mt-2 space-y-0.5">
              {group.items.map((item) => {
                const active = item.href === activeHref;
                const Icon = item.icon;
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className={cn(
                        "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition",
                        active
                          ? "bg-lime text-ink font-semibold"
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
        className="mt-4 flex items-center gap-3 rounded-2xl border border-line bg-ink px-3 py-2.5 transition hover:border-lime/40"
      >
        <Pet mood={streak > 2 ? "happy" : "idle"} color={profile?.petColor ?? "lime"} size={44} float={false} name={profile?.petName ?? "Bhai"} />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-semibold">{mounted ? profile?.petName ?? "Bhai" : "Bhai"}</span>
          <span className="block truncate text-[11px] text-paper/40">
            {mounted ? `${streak} day streak` : "day streak"}
          </span>
        </span>
        <span className="rounded-full bg-lime/15 px-2 py-0.5 text-[10px] font-semibold text-lime">FREE</span>
      </Link>

      <div className="mt-2 flex items-center justify-between px-2 text-[10px] text-paper/25" aria-label={`PADHLE MITTAR version ${APP_VERSION}`}>
        <span>PADHLE MITTAR</span>
        <span className="font-mono">v{APP_VERSION}</span>
      </div>
    </aside>
  );
}

