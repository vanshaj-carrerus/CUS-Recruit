import { Ambition } from "@/components/home/landing/ambition";
import { ArchitectureGrid } from "@/components/home/landing/architecture-grid";
import { CapabilityMarquee } from "@/components/home/landing/capability-marquee";
import { ClosingCta } from "@/components/home/landing/closing-cta";
import { Comparison } from "@/components/home/landing/comparison";
import { EcosystemOrbit } from "@/components/home/landing/ecosystem-orbit";
import { Faq } from "@/components/home/landing/faq";
import { landingFontVars } from "@/components/home/landing/fonts";
import { Hero } from "@/components/home/landing/hero";
import { ImpactMetrics } from "@/components/home/landing/impact-metrics";
import { LandingFooter } from "@/components/home/landing/landing-footer";
import { LandingNavbar } from "@/components/home/landing/landing-navbar";
import { ProcessTimeline } from "@/components/home/landing/process-timeline";
import { TrustStrip } from "@/components/home/landing/trust-strip";

export function LandingPage() {
  return (
    <div
      className={`dark theme-cus-ai ai-root ${landingFontVars} min-h-screen bg-background text-foreground antialiased`}
    >
      <LandingNavbar />
      <main>
        <Hero />
        <TrustStrip />
        <CapabilityMarquee />
        <ProcessTimeline />
        <ArchitectureGrid />
        <EcosystemOrbit />
        <Comparison />
        <ImpactMetrics />
        <Ambition />
        <Faq />
        <ClosingCta />
      </main>
      <LandingFooter />
    </div>
  );
}
