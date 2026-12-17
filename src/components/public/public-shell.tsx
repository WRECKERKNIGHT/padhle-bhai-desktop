import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { ButtonLink } from "@/components/ui/button";

export function PublicShell({
  children,
  eyebrow,
}: {
  children: React.ReactNode;
  eyebrow?: string;
}) {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="border-b border-line">
        <div className="container-bhai flex h-16 items-center justify-between gap-4">
          <Link href="/" prefetch={false} aria-label="PADHLE MITTAR home">
            <Logo />
          </Link>
          <nav className="hidden items-center gap-5 text-xs text-paper/55 sm:flex" aria-label="Main">
            <Link href="/desk" prefetch={false} className="transition hover:text-lime">The Desk</Link>
            <Link href="/exams" prefetch={false} className="transition hover:text-lime">Exams</Link>
            <Link href="/about" prefetch={false} className="transition hover:text-lime">About</Link>
            <Link href="/login" prefetch={false} className="transition hover:text-lime">Sign in</Link>
          </nav>
          <ButtonLink href="/start" prefetch={false} size="sm">
            Start free <ArrowRight className="h-3.5 w-3.5" />
          </ButtonLink>
        </div>
      </header>

      <main id="main" className="flex-1">{children}</main>

      <footer className="border-t border-line">
        <div className="container-bhai flex flex-col gap-6 py-8 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <Logo />
            {eyebrow ? <span className="mono-label text-paper/25">{eyebrow}</span> : null}
          </div>
          <nav className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-paper/40" aria-label="Footer">
            <Link href="/desk" prefetch={false} className="hover:text-lime">The Desk</Link>
            <Link href="/exams" prefetch={false} className="hover:text-lime">Exams</Link>
            <Link href="/about" prefetch={false} className="hover:text-lime">About</Link>
            <Link href="/login" prefetch={false} className="hover:text-lime">Sign in</Link>
            <Link href="/privacy" prefetch={false} className="hover:text-lime">Privacy</Link>
            <Link href="/terms" prefetch={false} className="hover:text-lime">Terms</Link>
            <Link href="/disclaimer" prefetch={false} className="hover:text-lime">Disclaimer</Link>
          </nav>
          <p className="text-[11px] text-paper/25">Independent. Not affiliated with any exam authority.</p>
        </div>
      </footer>
    </div>
  );
}
