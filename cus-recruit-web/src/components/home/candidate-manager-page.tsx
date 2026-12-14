"use client";

import { CandidateManagerBenefitSection } from "@/components/home/landing/candidate-manager-benefit";
import { CandidateManagerCapabilitiesSection } from "@/components/home/landing/candidate-manager-capabilities";
import { CandidateManagerHero } from "@/components/home/landing/candidate-manager-hero";
import { CandidateManagerPipelineSection } from "@/components/home/landing/candidate-manager-pipeline";
import { CandidateManagerWorkspaceSection } from "@/components/home/landing/candidate-manager-workspace";
import { LandingFooter } from "@/components/home/landing/landing-footer";
import { LandingNavbar } from "@/components/home/landing/landing-navbar";
import { jakarta, jetbrains } from "@/components/home/landing/product-ui";

export function CandidateManagerPage() {
  return (
    <div
      className={`${jakarta.variable} ${jetbrains.variable} min-h-screen bg-white font-[family-name:var(--font-jakarta)] text-[#1c1a20] antialiased`}
    >
      <LandingNavbar />
      <main className="laptop-fit">
        <CandidateManagerHero />
        <CandidateManagerBenefitSection />
        <CandidateManagerCapabilitiesSection />
        <CandidateManagerPipelineSection />
        <CandidateManagerWorkspaceSection />
      </main>
      <LandingFooter />
    </div>
  );
}
