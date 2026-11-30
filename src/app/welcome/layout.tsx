import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Welcome to PADHLE MITTAR",
  description:
    "A quick tour of the PADHLE MITTAR study desk: daily missions, planner, practice, mistake bank, mock tests, analytics and study pet.",
  alternates: { canonical: "/welcome" },
  robots: { index: true, follow: true },
};

export default function WelcomeLayout({ children }: { children: React.ReactNode }) {
  return children;
}
