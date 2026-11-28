import type { Metadata } from "next";
import { HandwrittenNotes } from "@/components/app/handwritten-notes";

export const metadata: Metadata = {
  title: "Handwritten short notes",
  description: "Original one-page handwritten-style revision notes for Physics, Chemistry, Maths and Biology.",
};

export default function HandwrittenNotesPage() {
  return <HandwrittenNotes />;
}
