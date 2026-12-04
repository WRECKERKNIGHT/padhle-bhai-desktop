import type { Metadata } from "next";
import { Suspense } from "react";
import { StudyLibrary } from "@/components/study/study-library";

export const metadata: Metadata = {
  title: "Study Shelf",
  description: "Board-wise notes, formula sheets, sample papers and question banks for classes 9 to 12.",
  robots: { index: false, follow: false },
};

function ShelfSkeleton() {
  return (
    <div className="mx-auto max-w-7xl animate-pulse pb-8">
      <div className="h-4 w-36 rounded-full bg-paper/10" />
      <div className="mt-4 h-44 rounded-[1.75rem] border border-line bg-ink-2" />
      <div className="mt-4 h-16 rounded-[1.5rem] border border-line bg-ink-2/70" />
      <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="h-64 rounded-[1.4rem] border border-line bg-ink-2" />
        ))}
      </div>
    </div>
  );
}

export default function StudyPage() {
  return (
    <Suspense fallback={<ShelfSkeleton />}>
      <StudyLibrary />
    </Suspense>
  );
}
