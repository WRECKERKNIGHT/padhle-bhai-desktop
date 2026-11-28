import { Suspense } from "react";
import type { Metadata } from "next";
import { BattleRoomView } from "@/components/app/battle-room";

export const metadata: Metadata = {
  title: "1v1 Battle",
  description: "Head-to-head practice room.",
};

async function Room({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  return <BattleRoomView code={code.toUpperCase()} />;
}

export default function BattleRoomPage({ params }: { params: Promise<{ code: string }> }) {
  return (
    <Suspense fallback={<div className="mx-auto h-96 max-w-3xl animate-pulse rounded-3xl bg-paper/5" />}>
      <Room params={params} />
    </Suspense>
  );
}
