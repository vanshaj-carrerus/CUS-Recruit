import type { ReactNode } from "react";

import { DashboardLayoutShell } from "@/components/layouts/dashboard-layout-shell";

interface DashboardLayoutProps {
  children: ReactNode;
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  return <DashboardLayoutShell>{children}</DashboardLayoutShell>;
}
