import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "The intro",
  description: "A 60-second look at PADHLE MITTAR: three daily missions, a mistake bank and a study pet.",
  alternates: { canonical: "/intro" },
};

export default function IntroLayout({ children }: { children: React.ReactNode }) {
  return children;
}
