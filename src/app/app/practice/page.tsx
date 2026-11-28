import { Suspense } from "react";
import type { Metadata } from "next";
import { PracticeRunner } from "@/components/practice/practice-runner";

export const metadata: Metadata = {
  title: "Practice",
  description: "A six-question drill with instant explanations and a pet that reacts.",
};

export default function PracticePage() {
  return (
    <Suspense fallback={<div className="mx-auto h-72 max-w-3xl animate-pulse rounded-3xl bg-paper/5" />}>
      <PracticeRunner />
    </Suspense>
  );
}
