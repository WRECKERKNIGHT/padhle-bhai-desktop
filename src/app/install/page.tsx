import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Check, Download, ExternalLink, Globe, Laptop, ShieldCheck, Smartphone } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { SiteHeader } from "@/components/public/site-header";
import { ButtonLink } from "@/components/ui/button";
import { installVersions, studyPackDownloads } from "@/lib/downloads";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://padhle-bhai-three.vercel.app";

export const metadata: Metadata = {
  title: "Install PADHLE MITTAR on Android, macOS or the web",
  description:
    "Download the right PADHLE MITTAR build for your device: native Android APK, macOS Apple Silicon DMG, macOS Intel DMG, or the browser desk.",
  alternates: { canonical: "/install" },
};

const platformIcons: Record<string, LucideIcon> = {
  web: Globe,
  android: Smartphone,
  "macos-arm": Laptop,
  "macos-intel": Laptop,
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "ItemList",
  name: "PADHLE MITTAR installable apps",
  url: `${siteUrl}/install`,
  itemListElement: installVersions.map((version, index) => ({
    "@type": "ListItem",
    position: index + 1,
    name: `${version.title} — ${version.platform}`,
    url: version.href,
  })),
};

export default function InstallPage() {
  return (
    <div className="min-h-dvh">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <SiteHeader />
      <main id="main" className="container-bhai py-14 sm:py-20">
        <p className="mono-label text-lime">Install desk</p>
        <h1 className="display mt-3 max-w-3xl text-4xl text-balance sm:text-6xl">
          Pick your device. <span className="serif italic text-paper/50">Keep the same desk.</span>
        </h1>
        <p className="mt-5 max-w-2xl text-sm leading-relaxed text-paper/50">
          The browser desk is live on v2.0.3. The Android and macOS installers are still the v2.0.2 native
          shells, and they open the latest web desk. Pick the file that matches your device. Downloads are
          direct, versioned and listed with their real file names - no fake store links.
        </p>
        <div className="mt-7 flex flex-wrap gap-3">
          <ButtonLink href="/start" size="sm">
            Open the web desk <ArrowRight className="h-3.5 w-3.5" />
          </ButtonLink>
          <Link
            href="#study-packs"
            className="inline-flex h-9 items-center rounded-full border border-line px-4 text-sm text-paper/60 transition hover:border-paper/40 hover:text-paper"
          >
            Study packs
          </Link>
        </div>

        <section aria-labelledby="versions-heading" className="mt-14">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 id="versions-heading" className="display text-2xl sm:text-3xl">
                Available builds
              </h2>
              <p className="mt-2 text-sm text-paper/45">Choose the one that matches your device.</p>
            </div>
            <p className="mono-label text-paper/30">Web: v2.0.3 live · Native shells: v2.0.2</p>
          </div>

          <div className="mt-6 grid gap-3 lg:grid-cols-2">
            {installVersions.map((version) => {
              const Icon = platformIcons[version.id] ?? Download;
              return (
                <article
                  key={version.id}
                  className="ink-card group flex flex-col p-5 transition hover:border-lime/40 hover:bg-ink-3/40 sm:p-6"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3">
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-line bg-ink text-lime transition group-hover:border-lime/40">
                        <Icon className="h-4 w-4" />
                      </span>
                      <div>
                        <p className="mono-label text-lime">{version.platform}</p>
                        <h3 className="display mt-1 text-xl">{version.title}</h3>
                      </div>
                    </div>
                    <span className="shrink-0 rounded-full border border-line px-2.5 py-1 text-[10px] font-semibold text-paper/50">
                      {version.version}
                    </span>
                  </div>

                  <p className="mt-4 flex-1 text-xs leading-relaxed text-paper/50">{version.detail}</p>

                  {version.filename ? (
                    <p className="mt-4 truncate font-mono text-[10px] text-paper/30">{version.filename}</p>
                  ) : (
                    <p className="mt-4 font-mono text-[10px] text-paper/30">padhle-bhai-three.vercel.app</p>
                  )}

                  <div className="mt-5 flex flex-wrap items-center gap-2">
                    <ButtonLink
                      href={version.href}
                      size="sm"
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`${version.title} download for ${version.platform}`}
                    >
                      <Download className="h-3.5 w-3.5" />
                      {version.id === "web" ? "Open desk" : "Download"}
                    </ButtonLink>
                    {version.checksumHref ? (
                      <a
                        href={version.checksumHref}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex h-9 items-center gap-1.5 rounded-full border border-line px-3 text-xs text-paper/50 transition hover:border-lime hover:text-lime focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime"
                      >
                        SHA256 <ExternalLink className="h-3 w-3" />
                      </a>
                    ) : null}
                    <span className="ml-auto flex items-center gap-1.5 text-[10px] text-paper/35">
                      <Check className="h-3 w-3 text-lime" />
                      {version.note}
                    </span>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        <section aria-labelledby="install-notes-heading" className="mt-10 grid gap-3 sm:grid-cols-2">
          <div className="ink-card p-5 sm:p-6">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-lime" />
              <h2 id="install-notes-heading" className="text-sm font-semibold">
                On macOS
              </h2>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-paper/45">
              The DMGs are ad-hoc signed, not Apple-notarized. Open the app by right-clicking and choosing
              Open the first time, then use it normally. Check the SHA256 file before installing if you are
              downloading from a mirror.
            </p>
          </div>
          <div className="ink-card p-5 sm:p-6">
            <div className="flex items-center gap-2">
              <Globe className="h-4 w-4 text-lime" />
              <h2 className="text-sm font-semibold">Sign in once, save everywhere</h2>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-paper/45">
              Use Google or email in the web and desktop desks, or email OTP in the Android app. Your profile
              and progress restore on sign-in and save automatically after that. Guest mode stays on this device.
            </p>
          </div>
        </section>

        <section id="study-packs" aria-labelledby="study-packs-heading" className="mt-14">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 id="study-packs-heading" className="display text-2xl sm:text-3xl">
                Study packs
              </h2>
              <p className="mt-2 text-sm text-paper/45">Small PDFs, made from official and public sources.</p>
            </div>
            <a
              href="/downloads/study-packs/manifest.json"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-xs text-paper/45 transition hover:text-lime"
            >
              Full manifest <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>
          <div className="mt-6 grid gap-2 sm:grid-cols-2">
            {studyPackDownloads.map((pack) => (
              <a
                key={pack.filename}
                href={pack.href}
                target="_blank"
                rel="noreferrer"
                className="ink-card group flex items-center gap-3 p-4 transition hover:border-lime/40 hover:bg-ink-3/40"
              >
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-line bg-ink text-[10px] font-semibold text-lime transition group-hover:border-lime/40">
                  PDF
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-paper">{pack.title}</span>
                  <span className="block truncate text-[11px] text-paper/40">{pack.note}</span>
                </span>
                <Download className="h-3.5 w-3.5 shrink-0 text-paper/25 transition group-hover:text-lime" />
              </a>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
