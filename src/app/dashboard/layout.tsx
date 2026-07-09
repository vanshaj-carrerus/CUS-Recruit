import type { ReactNode } from "react";
import Link from "next/link";
import { DashboardHeader } from "@/components/dashboard/dashboard-header";

interface DashboardLayoutProps {
  children: ReactNode;
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader />

      <div className="gradient-mesh">
        <section className="mx-auto w-full max-w-[1400px] px-6 py-8">{children}</section>
        <footer className="mx-auto w-full max-w-[1400px] px-6 pb-8 text-center text-xs text-foreground/45">
          <Link href="/privacy" className="font-medium text-primary hover:underline">
            Privacy Policy
          </Link>
        </footer>
      </div>
    </div>
  );
}
