"use client";

import { LandingFooter } from "@/components/home/landing/landing-footer";
import { LandingNavbar } from "@/components/home/landing/landing-navbar";
import { jakarta, jetbrains } from "@/components/home/landing/product-ui";
import { RecruitmentAnalyticsBenefitSection } from "@/components/home/landing/recruitment-analytics-benefit";
import { RecruitmentAnalyticsCapabilitiesSection } from "@/components/home/landing/recruitment-analytics-capabilities";
import { RecruitmentAnalyticsHero } from "@/components/home/landing/recruitment-analytics-hero";
import { RecruitmentAnalyticsPipelineSection } from "@/components/home/landing/recruitment-analytics-pipeline";
import { RecruitmentAnalyticsWorkspaceSection } from "@/components/home/landing/recruitment-analytics-workspace";

export function RecruitmentAnalyticsPage() {
  return (
    <div
      className={`${jakarta.variable} ${jetbrains.variable} min-h-screen bg-[#fbfaf8] font-[family-name:var(--font-jakarta)] text-[#1c1b20] antialiased`}
    >
      <LandingNavbar />
      <main className="laptop-fit">
        <RecruitmentAnalyticsHero />
        <RecruitmentAnalyticsBenefitSection />
        <RecruitmentAnalyticsCapabilitiesSection />
        <RecruitmentAnalyticsPipelineSection />
        <RecruitmentAnalyticsWorkspaceSection />
      </main>
      <LandingFooter />
    </div>
  );
}
