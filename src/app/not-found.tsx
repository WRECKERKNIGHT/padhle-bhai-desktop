import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { Pet } from "@/components/pet/pet";
import { ButtonLink } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="container-bhai flex h-16 items-center">
        <Link href="/" aria-label="PADHLE MITTAR home">
          <Logo />
        </Link>
      </header>

      <main id="main" className="container-bhai flex flex-1 flex-col items-center justify-center py-16 text-center">
        <Pet mood="sad" color="lime" size={190} name="Bhai" />
        <p className="mono-label mt-4 text-lime">404</p>
        <h1 className="display mt-3 text-5xl sm:text-6xl">Yeh page nahi mila.</h1>
        <p className="mt-4 max-w-md text-sm leading-relaxed text-paper/50">
          Even the pet is confused. The link is broken, the page moved, or you typed it at 2 am. All valid.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <ButtonLink href="/app" size="md">
            Back to the Desk <ArrowRight className="h-4 w-4" />
          </ButtonLink>
          <ButtonLink href="/" variant="outline" size="md">
            <ArrowLeft className="h-4 w-4" /> Home
          </ButtonLink>
        </div>
      </main>
    </div>
  );
}
