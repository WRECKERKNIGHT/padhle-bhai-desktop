import { Suspense } from "react";
import { MerchantNavyInterviewCoach } from "@/components/merchant-navy/interview-coach";
import { PageLoader } from "@/components/ui/page-loader";

export default function MerchantNavyMockInterviewPage() {
  return (
    <Suspense fallback={<PageLoader label="Mock interview khul raha hai" />}>
      <MerchantNavyInterviewCoach />
    </Suspense>
  );
}
