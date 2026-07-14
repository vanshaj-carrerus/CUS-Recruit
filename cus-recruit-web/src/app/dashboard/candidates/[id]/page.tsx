import { CandidateDetailView } from "@/components/dashboard/candidate-detail-view";

interface CandidatePageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ from?: string }>;
}

export default async function CandidatePage({
  params,
  searchParams,
}: CandidatePageProps) {
  const { id } = await params;
  const { from } = await searchParams;

  const backHref =
    from === "applications"
      ? "/dashboard/applications"
      : from === "candidates"
        ? "/dashboard/candidates"
        : from?.startsWith("/dashboard/")
          ? from
          : undefined;
  const backLabel =
    from === "applications"
      ? "Back to applications"
      : from === "candidates"
        ? "Back to candidates"
        : from?.startsWith("/dashboard/jobs/")
          ? "Back to job"
          : undefined;

  return (
    <main>
      <CandidateDetailView
        candidateId={id}
        backHref={backHref}
        backLabel={backLabel}
      />
    </main>
  );
}
