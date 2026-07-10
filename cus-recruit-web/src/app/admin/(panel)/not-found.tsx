import { NotFoundContent } from "@/components/layouts/not-found-content";

export default function AdminPanelNotFound() {
  return (
    <NotFoundContent
      eyebrow="Administration"
      description="This section doesn't exist, or you don't have access to it."
      homeHref="/admin"
      homeLabel="Back to admin console"
    />
  );
}
