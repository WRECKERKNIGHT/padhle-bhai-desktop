import type { Metadata } from "next";
import { MiniFocus } from "@/components/app/mini-focus";

export const metadata: Metadata = {
  title: "Mini focus",
  robots: { index: false, follow: false },
};

export default function MiniPage() {
  return <MiniFocus />;
}
