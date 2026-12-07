import { Suspense } from "react";
import type { Metadata } from "next";
import { PracticeRunner } from "@/components/practice/practice-runner";
import { PageLoader } from "@/components/ui/page-loader";

export const metadata: Metadata = {
  title: "Practice",
  description: "A six-question drill with instant explanations and a pet that reacts.",
};

export default function PracticePage() {
  return (
    <Suspense fallback={<PageLoader label="Practice set khul raha hai" />}>
      <PracticeRunner />
    </Suspense>
  );
}
