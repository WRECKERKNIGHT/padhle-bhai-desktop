import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Set up your desk",
  description:
    "Choose your exam, target percentile, attempt year and study pet. PADHLE BHAI builds a seven-day plan around it.",
  alternates: { canonical: "/onboarding" },
};

export default function OnboardingLayout({ children }: { children: React.ReactNode }) {
  return children;
}
