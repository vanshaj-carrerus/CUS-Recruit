import { AdminHeader } from "@/components/admin/admin-header";
import { NotFoundContent } from "@/components/layouts/not-found-content";
import { TenantAdminBackground } from "@/components/layouts/role-backgrounds";

export default function AdminNotFound() {
  return (
    <div className="theme-tenant-admin relative min-h-screen bg-background text-foreground">
      <TenantAdminBackground />
      <AdminHeader />
      <div className="relative">
        <section className="mx-auto w-full max-w-[1400px] px-5 py-6">
          <NotFoundContent
            eyebrow="Administration"
            description="The page you requested could not be found."
            homeHref="/admin"
            homeLabel="Back to admin console"
          />
        </section>
      </div>
    </div>
  );
}
