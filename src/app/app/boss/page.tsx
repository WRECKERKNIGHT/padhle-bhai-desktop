import type { Metadata } from "next";
import { BossArena } from "@/components/boss/boss-arena";

export const metadata: Metadata = {
  title: "Chapter Boss Fights",
  description: "Turn one chapter into a timed boss fight. Correct answers deal damage, wrong answers cost lives.",
};

export default function BossPage() {
  return <BossArena />;
}
