import { JobEditShell } from "@/components/dashboard/job-edit-shell";
import type { JobEditStep } from "@/lib/job-settings";

interface JobCreatePageProps {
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

export default async function JobCreatePage({
  searchParams,
}: JobCreatePageProps) {
  const { step } = await searchParams;
  const initialStep =
    step && VALID_STEPS.includes(step as JobEditStep)
      ? (step as JobEditStep)
      : "posting";

  return (
    <main>
      <JobEditShell mode="create" initialStep={initialStep} />
    </main>
  );
}
