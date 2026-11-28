import type { Metadata } from "next";
import { DoubtSolver } from "@/components/app/doubt-solver";

export const metadata: Metadata = {
  title: "Doubt Solver",
  description: "Academic doubts solved concept-first in Hinglish: concept, method, hints, then the answer.",
};

export default function DoubtPage() {
  return <DoubtSolver />;
}
