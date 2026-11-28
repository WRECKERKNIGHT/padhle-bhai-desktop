import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Create account",
  description: "Create your free PADHLE MITTAR account with email or Google, or continue as a guest.",
  robots: { index: false, follow: false },
};

export default function SignupLayout({ children }: { children: React.ReactNode }) {
  return children;
}
