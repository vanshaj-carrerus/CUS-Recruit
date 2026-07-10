import { CompanyDetailPanel } from "@/components/admin/company-detail-panel";

interface CompanyDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function CompanyDetailPage({ params }: CompanyDetailPageProps) {
  const { id } = await params;

  return <CompanyDetailPanel companyId={id} />;
}
