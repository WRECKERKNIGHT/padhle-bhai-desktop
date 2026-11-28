import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Logo } from "@/components/brand/logo";

export function LegalShell({
  title,
  updated,
  children,
}: {
  title: string;
  updated: string;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-dvh">
      <header className="border-b border-line">
        <div className="container-bhai flex h-16 items-center justify-between">
          <Link href="/" aria-label="PADHLE MITTAR home">
            <Logo />
          </Link>
          <Link href="/" className="text-xs text-paper/45 transition hover:text-paper">
            Back home
          </Link>
        </div>
      </header>

      <main id="main" className="container-bhai max-w-3xl py-12 sm:py-16">
        <Link href="/" className="inline-flex items-center gap-1.5 text-xs text-paper/40 hover:text-paper">
          <ArrowLeft className="h-3.5 w-3.5" /> Home
        </Link>
        <h1 className="display mt-6 text-4xl sm:text-5xl">{title}</h1>
        <p className="mono-label mt-4 text-paper/30">Last updated {updated}</p>

        <div className="prose-bhai mt-8">{children}</div>

        <div className="mt-12 border-t border-line pt-6 text-xs leading-relaxed text-paper/35">
          Questions, corrections or a data request:{" "}
          <a href="mailto:legal@padhlebhai.app" className="text-lime hover:underline">
            legal@padhlebhai.app
          </a>
          .
        </div>
      </main>
    </div>
  );
}
