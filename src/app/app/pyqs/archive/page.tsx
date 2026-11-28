import type { Metadata } from "next";
import { PyqArchive } from "@/components/app/pyq-archive";

export const metadata: Metadata = {
  title: "Official PYQ paper archive",
  description: "Official JEE Advanced, JEE Main, NEET, CUET and CBSE question-paper links.",
};

export default function PyqArchivePage() {
  return <PyqArchive />;
}
