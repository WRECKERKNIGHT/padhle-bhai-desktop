import { notFound } from "next/navigation";
import { MerchantNavyOwnerDetailSheet } from "@/components/merchant-navy/owner-detail-sheet";
import { getMerchantNavyCompanyDetail, merchantNavyCompanies } from "@/lib/merchant-navy";

export function generateStaticParams() {
  return merchantNavyCompanies.map((company) => ({ id: company.id }));
}

export default async function MerchantNavyCompanyDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const detail = getMerchantNavyCompanyDetail(id);
  if (!detail) notFound();
  return <MerchantNavyOwnerDetailSheet detail={detail} />;
}
