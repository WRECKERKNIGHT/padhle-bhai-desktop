"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { MessageCircle } from "lucide-react";

export function FloatingAddaButton() {
  const pathname = usePathname();

  if (pathname !== "/") return null;

  return (
    <Link
      href="/app/adda"
      aria-label="Open ADDA group chat"
      title="ADDA group chat"
      className="fixed bottom-[calc(1.5rem+env(safe-area-inset-bottom))] right-6 z-50 grid h-14 w-14 place-items-center rounded-full border-2 border-lime bg-lime text-ink shadow-[0_8px_30px_rgba(0,0,0,0.45)] transition hover:scale-105 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime focus-visible:ring-offset-2 focus-visible:ring-offset-ink motion-reduce:transform-none motion-reduce:transition-none"
    >
      <span className="flex flex-col items-center leading-none">
        <MessageCircle className="h-4 w-4" strokeWidth={2.4} />
        <span className="mt-0.5 text-[9px] font-bold uppercase tracking-widest">GC</span>
      </span>
    </Link>
  );
}
