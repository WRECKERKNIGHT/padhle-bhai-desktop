import { notFound } from "next/navigation";
import { MerchantNavyOwnerDetailSheet } from "@/components/merchant-navy/owner-detail-sheet";
import { getMerchantNavyCollegeDetail, merchantNavyColleges } from "@/lib/merchant-navy";

export function generateStaticParams() {
  return merchantNavyColleges.map((college) => ({ id: college.id }));
}

export default async function MerchantNavyCollegeDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const detail = getMerchantNavyCollegeDetail(id);
  if (!detail) notFound();
  return <MerchantNavyOwnerDetailSheet detail={detail} />;
}
