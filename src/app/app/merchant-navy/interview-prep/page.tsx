import { Suspense } from "react";
import { MerchantNavyInterviewPrep } from "@/components/merchant-navy/interview-prep-coach";
import { PageLoader } from "@/components/ui/page-loader";

export default function MerchantNavyInterviewPrepPage() {
  return (
    <Suspense fallback={<PageLoader label="Interview prep khul rahi hai" />}>
      <MerchantNavyInterviewPrep />
    </Suspense>
  );
}
