import type { ReactNode } from "react";

interface CareerSiteLayoutProps {
  children: ReactNode;
}

export default function CareerSiteLayout({ children }: CareerSiteLayoutProps) {
  return (
    <div className="fixed inset-0 z-50 flex flex-col overflow-hidden bg-[#0f1115]">
      {children}
    </div>
  );
}
