import { Suspense } from "react";
import type { Metadata } from "next";
import { LecturesBrowser } from "@/components/app/lectures-browser";

export const metadata: Metadata = {
  title: "Lectures",
  description: "Chapter-linked YouTube lectures with progress tracking.",
};

export default function LecturesPage() {
  return (
    <Suspense fallback={<div className="mx-auto h-96 max-w-6xl animate-pulse rounded-3xl bg-paper/5" />}>
      <LecturesBrowser />
    </Suspense>
  );
}
