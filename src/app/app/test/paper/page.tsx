import type { Metadata } from "next";
import { PaperRunner } from "@/components/test/paper-runner";

export const metadata: Metadata = {
  title: "Paper Mode",
  description: "A full exam-style paper with section tabs, a question palette, mark for review and one strict timer.",
};

export default function PaperModePage() {
  return <PaperRunner />;
}
