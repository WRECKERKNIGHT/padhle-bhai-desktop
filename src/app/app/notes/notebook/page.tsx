import { Suspense } from "react";
import type { Metadata } from "next";
import { NotebookPage } from "@/components/app/notebook-page";
import { PageLoader } from "@/components/ui/page-loader";

export const metadata: Metadata = {
  title: "Chapter notebook",
  description: "Full-page chapter notes in a handwritten notebook layout.",
  robots: { index: false, follow: false },
};

export default function ChapterNotebookPage() {
  return (
    <Suspense fallback={<PageLoader label="Chapter notebook khul raha hai" />}>
      <NotebookPage />
    </Suspense>
  );
}
