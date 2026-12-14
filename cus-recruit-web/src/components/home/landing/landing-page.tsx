import { homeSans, landingMono } from "@/components/home/landing/fonts";
import { LandingFooter } from "@/components/home/landing/landing-footer";
import { LandingNavbar } from "@/components/home/landing/landing-navbar";
import { Analytics } from "@/components/home/redesign/analytics";
import { CandidateExperience } from "@/components/home/redesign/candidate-experience";
import { Features, VisionBanner } from "@/components/home/redesign/features";
import { HomeHero, Intro, TrustedBy } from "@/components/home/redesign/hero";
import { Journey } from "@/components/home/redesign/journey";
import { RecruiterConnection } from "@/components/home/redesign/recruiters";

export function LandingPage() {
  return (
    <div
      className={`home-root ${homeSans.variable} ${landingMono.variable} min-h-screen overflow-x-clip bg-white selection:bg-violet-100 selection:text-violet-900`}
    >
      <LandingNavbar />

      <div className="home-wide mx-auto flex w-full max-w-[1128px] flex-col px-4 pb-20 sm:px-6 sm:pb-[110px]">
        <main className="flex flex-col">
          <HomeHero />
          <TrustedBy />
          <Intro />
          <Journey />
          <VisionBanner />
          <Features />
          <Analytics />
          <CandidateExperience />
          <RecruiterConnection />
        </main>
      </div>

      <LandingFooter />
    </div>
  );
}
