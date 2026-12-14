"use client";

import { JobManagementBenefitSection } from "@/components/home/landing/job-management-benefit";
import { JobManagementCapabilitiesSection } from "@/components/home/landing/job-management-capabilities";
import { JobManagementHero } from "@/components/home/landing/job-management-hero";
import { JobManagementPipelineSection } from "@/components/home/landing/job-management-pipeline";
import { JobManagementWorkspaceSection } from "@/components/home/landing/job-management-workspace";
import { LandingFooter } from "@/components/home/landing/landing-footer";
import { LandingNavbar } from "@/components/home/landing/landing-navbar";
import { jakarta, jetbrains } from "@/components/home/landing/product-ui";

export function JobManagementPage() {
  return (
    <div
      className={`${jakarta.variable} ${jetbrains.variable} min-h-screen bg-[#fafafb] font-[family-name:var(--font-jakarta)] text-[#1c1b22] antialiased`}
    >
      <LandingNavbar />
      <main className="laptop-fit">
        <JobManagementHero />
        <JobManagementBenefitSection />
        <JobManagementCapabilitiesSection />
        <JobManagementPipelineSection />
        <JobManagementWorkspaceSection />
      </main>
      <LandingFooter />
    </div>
  );
}
