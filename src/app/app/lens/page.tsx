import type { Metadata } from "next";
import { DoubtSolver } from "@/components/app/doubt-solver";

export const metadata: Metadata = {
  title: "Lens",
  description: "Photo a question and get a concept-first Hinglish explanation with hints and a final answer.",
};

export default function LensPage() {
  return <DoubtSolver variant="lens" />;
}
