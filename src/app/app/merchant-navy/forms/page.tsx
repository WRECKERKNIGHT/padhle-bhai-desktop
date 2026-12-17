import { Suspense } from "react";
import { MerchantNavyFormsChecklist } from "@/components/merchant-navy/forms-checklist";
import { PageLoader } from "@/components/ui/page-loader";

export default function MerchantNavyFormsPage() {
  return (
    <Suspense fallback={<PageLoader label="August forms khul rahe hain" />}>
      <MerchantNavyFormsChecklist />
    </Suspense>
  );
}
