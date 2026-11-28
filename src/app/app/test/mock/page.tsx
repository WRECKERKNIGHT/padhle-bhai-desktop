import type { Metadata } from "next";
import { MockRunner } from "@/components/test/mock-runner";

export const metadata: Metadata = {
  title: "Timed Mock",
  description: "A timed mock with JEE-style marking, subject breakdown and a full question review.",
};

export default function MockPage() {
  return <MockRunner />;
}
