import { Suspense } from "react";
import type { Metadata } from "next";
import { AchievementToast } from "@/components/app/achievement-toast";
import { AppGate } from "@/components/app/app-gate";
import { Sidebar } from "@/components/app/sidebar";
import { Topbar } from "@/components/app/topbar";
import { BottomTabs } from "@/components/app/bottom-tabs";
import { PetChat } from "@/components/app/pet-chat";
import { StudyNotch } from "@/components/app/study-notch";

export const metadata: Metadata = {
  title: "The Desk",
  description: "Your daily exam-prep desk: three missions, a mistake bank and a pet that remembers.",
  robots: { index: false, follow: false },
};


export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <AppGate>
      <div className="relative isolate flex min-h-dvh overflow-x-clip">
        <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 aurora-mesh">
          <div className="animate-blob absolute -left-32 -top-40 h-[36rem] w-[36rem] rounded-full bg-lime/10 blur-[120px]" />
          <div className="animate-blob-slow absolute -right-40 top-1/3 h-[32rem] w-[32rem] rounded-full bg-berry/10 blur-[120px]" />
          <div className="animate-blob absolute -bottom-52 left-1/3 h-[34rem] w-[34rem] rounded-full bg-tangerine/10 blur-[130px]" />
        </div>
        <Suspense fallback={null}>
          <Sidebar />
        </Suspense>
        <div className="flex min-w-0 flex-1 flex-col overflow-x-clip">
          <Topbar />
          <main id="main" className="min-w-0 flex-1 px-4 pb-28 pt-6 sm:px-6 lg:px-10 lg:pb-12">
            {children}
          </main>
          <Suspense fallback={null}>
            <BottomTabs />
          </Suspense>
          <Suspense fallback={null}>
            <PetChat />
          </Suspense>
          <StudyNotch />
          <Suspense fallback={null}>
            <AchievementToast />
          </Suspense>
        </div>
      </div>
    </AppGate>
  );
}
