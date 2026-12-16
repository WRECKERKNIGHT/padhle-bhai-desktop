import { Suspense } from "react";
import { MerchantNavyInterviewCoach } from "@/components/merchant-navy/interview-coach";
import { PageLoader } from "@/components/ui/page-loader";

export default function MerchantNavyInterviewPage() {
  return (
    <Suspense fallback={<PageLoader label="Interview coach khul raha hai" />}>
      <MerchantNavyInterviewCoach />
    </Suspense>
  );
}
