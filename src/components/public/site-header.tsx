import Link from "next/link";
import { ArrowRight, Download } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { ButtonLink } from "@/components/ui/button";

export function SiteHeader() {
  return (
    <header className="border-b border-line">
      <div className="container-bhai flex h-16 items-center justify-between gap-4">
        <Link href="/" aria-label="PADHLE MITTAR home" className="display text-lg tracking-tight">
          <Logo />
        </Link>
        <nav className="hidden items-center gap-6 text-sm text-paper/60 md:flex" aria-label="Main navigation">
          <Link href="/exams" className="transition hover:text-paper">
            Exams
          </Link>
          <Link href="/merchant-navy" className="transition hover:text-paper">
            Merchant Navy
          </Link>
          <Link href="/resources" className="transition hover:text-paper">
            Resources
          </Link>
          <Link href="/install" className="transition hover:text-paper">
            Install
          </Link>
          <Link href="/intro" className="transition hover:text-paper">
            Intro
          </Link>
        </nav>
        <div className="flex items-center gap-2">
          <ButtonLink href="/install" variant="ghost" size="sm" className="hidden sm:inline-flex">
            <Download className="h-3.5 w-3.5" />
            All installs
          </ButtonLink>
          <ButtonLink href="/start" size="sm">
            Start free <ArrowRight className="h-3.5 w-3.5" />
          </ButtonLink>
        </div>
      </div>
    </header>
  );
}
