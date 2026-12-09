import { Suspense } from "react";
import type { Metadata } from "next";
import { BattleRoomView } from "@/components/app/battle-room";
import { PageLoader } from "@/components/ui/page-loader";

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
    <Suspense fallback={<PageLoader label="Battle room load ho raha hai" />}>
      <Room params={params} />
    </Suspense>
  );
}
