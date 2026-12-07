import { Suspense } from "react";
import type { Metadata } from "next";
import { NotesHub } from "@/components/app/notes-hub";
import { PageLoader } from "@/components/ui/page-loader";

export const metadata: Metadata = {
  title: "Notes",
  description: "Choose a class, subject and chapter to open a full-page notebook.",
};

export default function NotesPage() {
  return (
    <Suspense fallback={<PageLoader label="Notes desk khul raha hai" />}>
      <NotesHub />
    </Suspense>
  );
}
