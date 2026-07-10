import { NotFoundContent } from "@/components/layouts/not-found-content";

export default function DashboardNotFound() {
  return (
    <NotFoundContent
      eyebrow="Workspace"
      description="This page doesn't exist in your workspace, or it may have been moved or removed."
      homeHref="/dashboard"
      homeLabel="Back to dashboard"
    />
  );
}
