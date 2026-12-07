import { Suspense } from "react";
import type { Metadata } from "next";
import { LecturesBrowser } from "@/components/app/lectures-browser";
import { PageLoader } from "@/components/ui/page-loader";

export const metadata: Metadata = {
  title: "Lectures",
  description: "Chapter-linked YouTube lectures with progress tracking.",
};

export default function LecturesPage() {
  return (
    <Suspense fallback={<PageLoader label="Lecture hall khul raha hai" />}>
      <LecturesBrowser />
    </Suspense>
  );
}
