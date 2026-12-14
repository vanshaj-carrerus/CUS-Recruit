"use client";

import { LandingFooter } from "@/components/home/landing/landing-footer";
import { LandingNavbar } from "@/components/home/landing/landing-navbar";
import { ProductBenefitSection } from "@/components/home/landing/product-benefit";
import { ProductCapabilitiesSection } from "@/components/home/landing/product-capabilities";
import { ProductHero } from "@/components/home/landing/product-hero";
import { ProductPipelineSection } from "@/components/home/landing/product-pipeline";
import { ProductWorkspaceSection } from "@/components/home/landing/product-workspace";
import { jetbrains, manrope } from "@/components/home/landing/product-ui";

export function ProductPage() {
  return (
    <div
      className={`${manrope.variable} ${jetbrains.variable} min-h-screen bg-white font-[family-name:var(--font-manrope)] text-[#1f1f22] antialiased`}
    >
      <LandingNavbar />
      <main className="laptop-fit">
        <ProductHero />
        <ProductBenefitSection />
        <ProductCapabilitiesSection />
        <ProductPipelineSection />
        <ProductWorkspaceSection />
      </main>
      <LandingFooter />
    </div>
  );
}
