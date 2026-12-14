import type { ReactNode } from "react";

import { AdminHeader } from "@/components/admin/admin-header";
import { TenantAdminBackground } from "@/components/layouts/role-backgrounds";

interface AdminPanelLayoutProps {
  children: ReactNode;
}

export default function AdminPanelLayout({ children }: AdminPanelLayoutProps) {
  return (
    <div className="theme-tenant-admin relative min-h-screen bg-background text-foreground">
      <TenantAdminBackground />
      <AdminHeader />
      <div className="relative">
        <section className="mx-auto w-full max-w-[1400px] px-5 py-8 sm:px-6">{children}</section>
      </div>
    </div>
  );
}
  