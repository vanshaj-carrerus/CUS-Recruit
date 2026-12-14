"use client";

import Image from "next/image";
import Link from "next/link";

export function ProcessCards() {
  return (
    <section id="process" className="relative overflow-hidden bg-white pt-16 pb-24 md:pt-20 md:pb-32">
      {/* 1. Statement Strip with Left & Right Ghost Text (Screenshot match) */}
      <div className="relative w-full overflow-hidden px-4 sm:px-6">
        <div className="relative mx-auto flex items-center justify-center max-w-[1600px]">
          {/* Left Ghost / Faded Text */}
          <div
            aria-hidden="true"
            className="hidden lg:block absolute -left-12 xl:left-0 text-right select-none pointer-events-none opacity-25 text-slate-400 font-extrabold text-xl sm:text-2xl md:text-[28px] lg:text-[32px] leading-[1.25] tracking-tight max-w-[340px]"
          >
            <p>re faster, attract</p>
            <p>eams, simplify</p>
            <p>ithout friction.</p>
          </div>

          {/* Center Main Statement formatted in exactly 3 lines */}
          <div className="relative z-10 text-center max-w-[920px] mx-auto px-4">
            <h2 className="text-xl sm:text-2xl md:text-[28px] lg:text-[31px] xl:text-[32px] font-extrabold text-slate-900 leading-[1.28] tracking-tight">
              CUS Recruit helps growing companies hire faster, attract{" "}
              <br className="hidden sm:inline" />
              the right talent, build high-performing teams, simplify{" "}
              <br className="hidden sm:inline" />
              recruitment, and scale their business without friction.
            </h2>
            
            {/* Book a Demo Button */}
            <div className="mt-7 sm:mt-9 flex justify-center">
              <Link
                href="/book-a-demo"
                className="rounded-full bg-[#0B132B] px-7 py-3 text-sm font-semibold text-white shadow-md hover:bg-slate-800 active:scale-[0.98] transition-all"
              >
                Book a demo
              </Link>
            </div>
          </div>

          {/* Right Ghost / Faded Text */}
          <div
            aria-hidden="true"
            className="hidden lg:block absolute -right-12 xl:right-0 text-left select-none pointer-events-none opacity-25 text-slate-400 font-extrabold text-xl sm:text-2xl md:text-[28px] lg:text-[32px] leading-[1.25] tracking-tight max-w-[340px]"
          >
            <p>CUS Recruit help</p>
            <p>the right talent</p>
            <p>recruitment, an</p>
          </div>
        </div>
      </div>

      {/* 2. Main Process Section Header formatted in exactly 3 lines */}
      <div className="mx-auto max-w-5xl px-6 sm:px-10 text-center mt-24 md:mt-32 mb-16">
        <h3 className="text-2xl sm:text-3xl md:text-[32px] font-extrabold text-slate-900 leading-[1.3] tracking-tight max-w-[940px] mx-auto">
          The world’s growing companies use CUS Recruit,{" "}
          <br className="hidden sm:inline" />
          the all in one recruitment platform. Get everything you need{" "}
          <br className="hidden sm:inline" />
          to attract, hire, and build high performing teams.
        </h3>
      </div>

      {/* 3. 4-Stage Connected Workflow Cards Grid with GrowingCompanyCards Images */}
      <div className="mx-auto w-full max-w-[1360px] 2xl:max-w-[1380px] px-6 sm:px-10 lg:px-12">
        <div className="relative grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 xl:gap-6.5 items-stretch">
          {/* Connector Dashed Lines (Visible on desktop) */}
          <div className="hidden lg:block absolute top-1/2 left-0 right-0 h-0.5 border-t-2 border-dashed border-slate-300/80 -z-0 pointer-events-none -translate-y-6" />

          {/* CARD 1: ATTRACT (#FF9365) */}
          <div className="relative z-10 flex flex-col justify-between rounded-3xl bg-[#FF9365] p-6 sm:p-7 shadow-sm text-slate-900 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl min-h-[380px]">
            <div>
              <h4 className="text-2xl sm:text-[26px] font-bold tracking-tight mb-4">Attract</h4>
              
              {/* Inner Mockup Image */}
              <div className="relative w-full h-[175px] sm:h-[185px] flex items-center justify-center">
                <div className="relative w-full h-full max-w-[270px]">
                  <Image
                    src="/GrowingCompanyCards/Attract.png"
                    alt="Attract candidates"
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 280px"
                    className="object-contain scale-100"
                    priority
                  />
                </div>
              </div>
            </div>

            <p className="mt-5 text-[16px] sm:text-[17px] xl:text-[18px] font-medium text-slate-900 leading-[1.36] tracking-[-0.01em]">
              Showcase your employer brand and reach the right candidates across multiple channels.
            </p>
          </div>

          {/* CARD 2: ENGAGE (#A1A0FF) */}
          <div className="relative z-10 flex flex-col justify-between rounded-3xl bg-[#A1A0FF] p-6 sm:p-7 shadow-sm text-slate-900 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl min-h-[380px]">
            <div>
              <h4 className="text-2xl sm:text-[26px] font-bold tracking-tight mb-4">Engage</h4>
              
              {/* Inner Mockup Image */}
              <div className="relative w-full h-[185px] sm:h-[195px] flex items-center justify-center">
                <div className="relative w-full h-full max-w-[275px] sm:max-w-[285px]">
                  <Image
                    src="/GrowingCompanyCards/Engage.png"
                    alt="Engage candidates"
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 280px"
                    className="object-contain scale-100 sm:scale-[1.02]"
                    priority
                  />
                </div>
              </div>
            </div>

            <p className="mt-5 text-[16px] sm:text-[17px] xl:text-[18px] font-medium text-slate-900 leading-[1.36] tracking-[-0.01em]">
              Nurture relationships with candidates and keep them informed at every step.
            </p>
          </div>

          {/* CARD 3: HIRE (#9AFFB2) */}
          <div className="relative z-10 flex flex-col justify-between rounded-3xl bg-[#9AFFB2] p-6 sm:p-7 shadow-sm text-slate-900 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl min-h-[380px]">
            <div>
              <h4 className="text-2xl sm:text-[26px] font-bold tracking-tight mb-4">Hire</h4>
              
              {/* Inner Mockup Image */}
              <div className="relative w-full h-[175px] sm:h-[185px] flex items-center justify-center">
                <div className="relative w-full h-full max-w-[270px]">
                  <Image
                    src="/GrowingCompanyCards/Hire.png"
                    alt="Hire candidates"
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 280px"
                    className="object-contain scale-[0.98]"
                    priority
                  />
                </div>
              </div>
            </div>

            <p className="mt-5 text-[16px] sm:text-[17px] xl:text-[18px] font-medium text-slate-900 leading-[1.36] tracking-[-0.01em]">
              Collaborate with your team, evaluate candidates and make confident hiring decisions.
            </p>
          </div>

          {/* CARD 4: ONBOARD (#FFEEA0) */}
          <div className="relative z-10 flex flex-col justify-between rounded-3xl bg-[#FFEEA0] p-6 sm:p-7 shadow-sm text-slate-900 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl min-h-[380px]">
            <div>
              <h4 className="text-2xl sm:text-[26px] font-bold tracking-tight mb-4">Onboard</h4>
              
              {/* Inner Mockup Image */}
              <div className="relative w-full h-[175px] sm:h-[185px] flex items-center justify-center">
                <div className="relative w-full h-full max-w-[270px]">
                  <Image
                    src="/GrowingCompanyCards/Onboard.png"
                    alt="Onboard new hires"
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 280px"
                    className="object-contain scale-[0.98]"
                    priority
                  />
                </div>
              </div>
            </div>

            <p className="mt-5 text-[16px] sm:text-[17px] xl:text-[18px] font-medium text-slate-900 leading-[1.36] tracking-[-0.01em]">
              Give new hires a smooth start with a structured and seamless onboarding experience.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
