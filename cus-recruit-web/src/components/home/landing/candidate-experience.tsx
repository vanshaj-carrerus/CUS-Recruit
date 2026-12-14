"use client";

import Image from "next/image";
import { useRef } from "react";

const CANDIDATE_EXPERIENCE_CARDS = [
  {
    id: "build-career-site",
    title: "Build Career Site",
    description:
      "Create and update your website with ease, keeping it fresh and engaging at all times.",
    bgColor: "bg-[#E6EDFD]",
    image: "/candidate Analytcs/buildCareerSite.png",
  },
  {
    id: "attract-right-candidates",
    title: "Attract Right Candidates",
    description:
      "Turn more applicants into qualified candidates with a career site that looks great, feels engaging, and works even better.",
    bgColor: "bg-[#F7E4FE]",
    image: "/candidate Analytcs/Attract.png",
  },
  {
    id: "connect-with-candidates",
    title: "Connect With Candidates",
    description:
      "Connect with your company and get alerted when new candidates match your profile, helping you build a stronger talent pool.",
    bgColor: "bg-[#E5F7ED]",
    image: "/candidate Analytcs/connect.png",
  },
  {
    id: "engage-candidates",
    title: "Engage Candidates",
    description:
      "Reach the right candidates at the right time with targeted email campaigns that build real momentum and drive meaningful engagement.",
    bgColor: "bg-[#FEF2E4]",
    image: "/candidate Analytcs/engage.png",
  },
  {
    id: "onboard-new-hires",
    title: "Onboard New Hires",
    description:
      "Onboard your future colleagues with TalentPath, creating a smooth and engaging experience from day one.",
    bgColor: "bg-[#E5EFFE]",
    image: "/candidate Analytcs/onboards.png",
  },
];

// 6 repetitions of CANDIDATE_EXPERIENCE_CARDS to ensure endless cards on all screen sizes
const INFINITE_CANDIDATE_CARDS = Array.from({ length: 6 }).flatMap((_, loopIdx) =>
  CANDIDATE_EXPERIENCE_CARDS.map((card) => ({
    ...card,
    loopKey: `${card.id}-loop-${loopIdx}`,
  }))
);

export function CandidateExperienceSection() {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const isDragging = useRef(false);
  const startX = useRef(0);
  const scrollStart = useRef(0);

  const scrollLeft = () => {
    const container = scrollContainerRef.current;
    if (!container) return;
    const setWidth = container.scrollWidth / 6;
    if (container.scrollLeft <= 30 && setWidth > 0) {
      container.scrollLeft += setWidth * 2;
    }
    container.scrollBy({ left: -340, behavior: "smooth" });
  };

  const scrollRight = () => {
    const container = scrollContainerRef.current;
    if (!container) return;
    container.scrollBy({ left: 340, behavior: "smooth" });
  };

  const handleScroll = () => {
    const container = scrollContainerRef.current;
    if (!container) return;
    const setWidth = container.scrollWidth / 6;
    if (setWidth <= 0) return;
    // Seamlessly loop back by 1 set when scrolling past set 3
    if (container.scrollLeft >= setWidth * 3) {
      container.scrollLeft -= setWidth;
    }
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    isDragging.current = true;
    startX.current = e.pageX - (scrollContainerRef.current?.offsetLeft || 0);
    scrollStart.current = scrollContainerRef.current?.scrollLeft || 0;
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging.current || !scrollContainerRef.current) return;
    e.preventDefault();
    const x = e.pageX - (scrollContainerRef.current.offsetLeft || 0);
    const walk = (x - startX.current) * 1.5;
    scrollContainerRef.current.scrollLeft = scrollStart.current - walk;
  };

  const handleMouseUpOrLeave = () => {
    isDragging.current = false;
  };

  return (
    <section id="candidate-experience" className="relative overflow-hidden bg-white pt-8 pb-20 md:pb-28">
      {/* 1. Section Title aligned with standard container */}
      <div className="mx-auto w-full max-w-[1540px] px-6 sm:px-10 lg:px-14">
        <div className="text-left mb-10 md:mb-12">
          <h3 className="text-3xl sm:text-4xl md:text-[38px] font-extrabold text-slate-900 tracking-tight leading-tight">
            Candidate experience. Make a great first impression.
          </h3>
        </div>
      </div>

      {/* 2. Full-Width Carousel Track bleeding to right edge of screen */}
      <div className="w-full overflow-hidden [--carousel-pad:1.5rem] sm:[--carousel-pad:2.5rem] lg:[--carousel-pad:3.5rem]">
        <div
          ref={scrollContainerRef}
          onScroll={handleScroll}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUpOrLeave}
          onMouseLeave={handleMouseUpOrLeave}
          className="flex items-stretch gap-6 sm:gap-7 overflow-x-auto pb-8 pt-2 scrollbar-none scroll-smooth cursor-grab active:cursor-grabbing select-none"
          style={{
            scrollbarWidth: "none",
            msOverflowStyle: "none",
            paddingLeft: "max(var(--carousel-pad), calc((100% - 1540px) / 2 + var(--carousel-pad)))",
            paddingRight: "max(2rem, calc((100% - 1540px) / 2 + 2rem))",
          }}
        >
          {INFINITE_CANDIDATE_CARDS.map((card) => (
            <div
              key={card.loopKey}
              className={`relative group shrink-0 select-none w-[275px] sm:w-[295px] h-[350px] sm:h-[365px] rounded-[28px] ${card.bgColor} p-5.5 sm:p-6 shadow-sm flex flex-col justify-between transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl`}
            >
              {/* Top Mockup Image from candidate Analytcs folder */}
              <div className="relative w-full h-[155px] sm:h-[165px] flex items-center justify-center">
                <Image
                  src={card.image}
                  alt={card.title}
                  fill
                  sizes="(max-width: 640px) 275px, 295px"
                  className="object-contain"
                  priority
                />
              </div>

              {/* Bottom Typography Content */}
              <div className="mt-4">
                <h4 className="text-[18px] sm:text-[19.5px] font-extrabold text-slate-900 tracking-tight leading-snug">
                  {card.title}
                </h4>
                <p className="mt-2 text-[13px] sm:text-[13.5px] text-slate-700 leading-[1.45] font-normal">
                  {card.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 3. Navigation Buttons aligned with standard container */}
      <div className="mx-auto w-full max-w-[1540px] px-6 sm:px-10 lg:px-14">
        <div className="mt-4 flex justify-end items-center gap-3">
          <button
            onClick={scrollLeft}
            className="h-11 w-11 sm:h-12 sm:w-12 rounded-full border-[1.8px] border-slate-900 bg-[#FF9365] flex items-center justify-center text-slate-900 shadow-[2px_2px_0px_#0f172a] hover:brightness-95 active:translate-x-0.5 active:translate-y-0.5 transition-all"
            aria-label="Scroll previous"
          >
            <svg className="w-5 h-5 stroke-[2.5]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
          </button>
          <button
            onClick={scrollRight}
            className="h-11 w-11 sm:h-12 sm:w-12 rounded-full border-[1.8px] border-slate-900 bg-[#FF9365] flex items-center justify-center text-slate-900 shadow-[2px_2px_0px_#0f172a] hover:brightness-95 active:translate-x-0.5 active:translate-y-0.5 transition-all"
            aria-label="Scroll next"
          >
            <svg className="w-5 h-5 stroke-[2.5]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" />
            </svg>
          </button>
        </div>
      </div>
    </section>
  );
}
