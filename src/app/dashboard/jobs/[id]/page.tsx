import { JobApplicationsBoard } from "@/components/dashboard/job-applications-board";

interface JobPageProps {
  params: Promise<{ id: string }>;
}

export default async function JobApplicationsPage({ params }: JobPageProps) {
  const { id } = await params;

  return (
    <main>
      <JobApplicationsBoard jobId={id} />
    </main>
  );
}
