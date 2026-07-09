import { JobEditShell } from "@/components/dashboard/job-edit-shell";
import type { JobEditStep } from "@/lib/job-settings";

interface JobEditPageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ step?: string }>;
}

const VALID_STEPS: JobEditStep[] = [
  "posting",
  "application",
  "interaction",
  "stages",
  "evaluation",
  "team",
];

export default async function JobEditPage({
  params,
  searchParams,
}: JobEditPageProps) {
  const { id } = await params;
  const { step } = await searchParams;
  const initialStep =
    step && VALID_STEPS.includes(step as JobEditStep)
      ? (step as JobEditStep)
      : "posting";

  return (
    <main>
      <JobEditShell jobId={id} initialStep={initialStep} />
    </main>
  );
}
