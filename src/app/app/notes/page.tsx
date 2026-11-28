import { Suspense } from "react";
import type { Metadata } from "next";
import { NotesWorkspace } from "@/components/app/notes-workspace";

export const metadata: Metadata = {
  title: "Notes",
  description: "Chapter-linked notes with AI revision cards.",
};

export default function NotesPage() {
  return (
    <Suspense fallback={<div className="mx-auto h-96 max-w-6xl animate-pulse rounded-3xl bg-paper/5" />}>
      <NotesWorkspace />
    </Suspense>
  );
}
