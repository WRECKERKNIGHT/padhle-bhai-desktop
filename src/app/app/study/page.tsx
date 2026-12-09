import type { Metadata } from "next";
import { Suspense } from "react";
import { StudyLibrary } from "@/components/study/study-library";
import { PageLoader } from "@/components/ui/page-loader";

export const metadata: Metadata = {
  title: "Study Shelf",
  description: "Board-wise notes, formula sheets, sample papers and question banks for classes 9 to 12.",
  robots: { index: false, follow: false },
};

export default function StudyPage() {
  return (
    <Suspense fallback={<PageLoader label="Study shelf khul raha hai" />}>
      <StudyLibrary />
    </Suspense>
  );
}
