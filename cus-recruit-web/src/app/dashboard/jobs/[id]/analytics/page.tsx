import { JobAnalyticsView } from "@/components/dashboard/job-analytics-view";

interface JobAnalyticsPageProps {
  params: Promise<{ id: string }>;
}

export default async function JobAnalyticsPage({ params }: JobAnalyticsPageProps) {
  const { id } = await params;

  return (
    <main>
      <JobAnalyticsView jobId={id} />
    </main>
  );
}
