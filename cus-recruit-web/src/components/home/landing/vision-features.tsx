"use client";

import Image from "next/image";
import { useRef } from "react";

const CAROUSEL_CARDS = [
  {
    id: "discover-talent",
    title: "Discover Talent",
    description:
      "AI-powered candidate discovery based on skills, experience, and career patterns.",
    doodle: (
      <div className="relative w-20 h-20">
        {/* Back Document (Warm Brown/Terracotta Tinted) */}
        <div className="absolute top-2 left-0 w-13 h-16 rounded-xl border-[1.8px] border-slate-900 bg-[#C89679] transform -rotate-6 shadow-sm" />
        {/* Front Document */}
        <div className="absolute top-0 left-3 w-13 h-16 rounded-xl border-[1.8px] border-slate-900 bg-white p-1.5 flex flex-col justify-between shadow-sm">
          <div className="flex items-center gap-1">
            <div className="h-4 w-4 rounded-full border border-slate-900 bg-slate-800 flex items-center justify-center">
              <span className="h-1.5 w-1.5 rounded-full bg-slate-300" />
            </div>
            <div className="h-1.5 w-5 bg-slate-400 rounded-sm" />
          </div>
          <div className="space-y-1 my-auto">
            <div className="h-1 w-full bg-slate-400 rounded-sm" />
            <div className="h-1 w-3/4 bg-slate-400 rounded-sm" />
          </div>
        </div>
        {/* Magnifying Glass with Terracotta Ring */}
        <div className="absolute -bottom-1 -right-1 z-10">
          <div className="relative">
            {/* Glass Lens with Thick Rim */}
            <div className="h-9 w-9 rounded-full border-[2.5px] border-slate-900 bg-[#C86A4B]/20 ring-4 ring-[#C86A4B] flex items-center justify-center shadow-md">
              <span className="h-4 w-4 rounded-full border border-white/40" />
            </div>
            {/* Handle */}
            <div className="absolute -bottom-2 -right-2 h-4 w-2 bg-slate-900 rounded-sm transform rotate-[-45deg] border border-slate-900 shadow-sm" />
          </div>
        </div>
      </div>
    ),
  },
  {
    id: "smart-matching",
    title: "Smart Matching",
    description:
      "Surface the candidates most aligned with your role, automatically.",
    doodle: (
      <div className="relative w-20 h-20">
        {/* Back Document */}
        <div className="absolute top-2 left-1 w-13 h-16 rounded-xl border-[1.8px] border-slate-900 bg-[#C89679] transform -rotate-3 shadow-sm" />
        {/* Front Profile Card */}
        <div className="absolute top-0 left-3 w-13 h-16 rounded-xl border-[1.8px] border-slate-900 bg-white p-1.5 flex flex-col justify-between shadow-sm">
          <div className="flex justify-center pt-1">
            <div className="h-5 w-5 rounded-full border-[1.5px] border-slate-900 bg-slate-800 flex items-center justify-center">
              <span className="h-2 w-2 rounded-full bg-slate-200" />
            </div>
          </div>
          <div className="space-y-1 my-auto">
            <div className="h-1 w-full bg-slate-400 rounded-sm" />
            <div className="h-1 w-2/3 mx-auto bg-slate-400 rounded-sm" />
          </div>
        </div>
        {/* Green Checkmark Badge */}
        <div className="absolute top-1 right-2 z-10 h-6 w-6 rounded-full border-[1.8px] border-slate-900 bg-emerald-400 flex items-center justify-center shadow-md">
          <svg className="w-3.5 h-3.5 text-slate-900 stroke-[3.5]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        </div>
      </div>
    ),
  },
  {
    id: "interview-intelligence",
    title: "Interview Intelligence",
    description:
      "Generate role-specific questions and evaluation criteria in seconds.",
    doodle: (
      <div className="relative w-20 h-20 flex items-center justify-center">
        {/* Robot Evaluator */}
        <div className="relative">
          {/* Cute Robot Head */}
          <div className="h-10 w-11 rounded-xl border-[1.8px] border-slate-900 bg-white p-1 flex flex-col items-center justify-center shadow-sm">
            {/* Eyes */}
            <div className="flex gap-2">
              <span className="h-2 w-2 rounded-full bg-slate-900" />
              <span className="h-2 w-2 rounded-full bg-slate-900" />
            </div>
            {/* Grid mouth */}
            <div className="mt-1 flex gap-0.5">
              <span className="w-1 h-1 bg-slate-400 rounded-xs" />
              <span className="w-1 h-1 bg-slate-400 rounded-xs" />
              <span className="w-1 h-1 bg-slate-400 rounded-xs" />
            </div>
          </div>
          {/* Antenna */}
          <div className="absolute -top-2.5 left-1/2 -translate-x-1/2 flex flex-col items-center">
            <span className="h-1.5 w-1.5 rounded-full border border-slate-900 bg-amber-400" />
            <span className="h-1.5 w-0.5 bg-slate-900" />
          </div>
          {/* Conversation / Checklist Bubble */}
          <div className="absolute -bottom-2 -right-3 rounded-lg border-[1.8px] border-slate-900 bg-[#C89679] p-1 shadow-md flex flex-col gap-1">
            <div className="flex items-center gap-1">
              <span className="h-1 w-1 rounded-full bg-white" />
              <span className="w-3 h-0.5 bg-white rounded" />
            </div>
            <div className="flex items-center gap-1">
              <span className="h-1 w-1 rounded-full bg-white" />
              <span className="w-2 h-0.5 bg-white rounded" />
            </div>
          </div>
        </div>
      </div>
    ),
  },
  {
    id: "candidate-insights",
    title: "Candidate Insights",
    description:
      "See strengths, relevant experience, potential gaps, and career signals at a glance.",
    doodle: (
      <div className="relative w-20 h-20">
        {/* Back Card */}
        <div className="absolute top-1 left-0 w-12 h-15 rounded-xl border-[1.8px] border-slate-900 bg-[#C89679] transform -rotate-6 shadow-sm" />
        {/* Front Profile Card */}
        <div className="absolute top-0 left-2 w-12 h-15 rounded-xl border-[1.8px] border-slate-900 bg-white p-1.5 shadow-sm">
          <div className="h-3.5 w-3.5 rounded-full border border-slate-900 bg-slate-800" />
          <div className="mt-1 space-y-0.5">
            <div className="h-0.5 w-6 bg-slate-400 rounded" />
            <div className="h-0.5 w-4 bg-slate-400 rounded" />
          </div>
        </div>
        {/* Mini Growth Bar Chart */}
        <div className="absolute -bottom-1 -right-1 w-11 h-10 rounded-lg border-[1.8px] border-slate-900 bg-white p-1 shadow-md flex items-end justify-between gap-1">
          <div className="w-1.5 bg-[#C86A4B] h-3 rounded-t-sm" />
          <div className="w-1.5 bg-amber-400 h-5 rounded-t-sm" />
          <div className="w-1.5 bg-emerald-500 h-7 rounded-t-sm" />
        </div>
      </div>
    ),
  },
  {
    id: "hiring-collaboration",
    title: "Hiring Collaboration",
    description:
      "Keep feedback, decisions, scorecards and candidate discussions organized in one shared workspace.",
    doodle: (
      <div className="relative w-20 h-20 flex items-center justify-center">
        {/* Team Collaboration Badge */}
        <div className="relative">
          <div className="w-14 h-11 rounded-xl border-[1.8px] border-slate-900 bg-white p-1.5 flex items-center justify-between shadow-sm">
            <div className="flex -space-x-2">
              <span className="h-5 w-5 rounded-full border border-slate-900 bg-[#C89679]" />
              <span className="h-5 w-5 rounded-full border border-slate-900 bg-slate-800" />
            </div>
            <span className="text-[11px] font-bold text-slate-900">💬</span>
          </div>
          <div className="absolute -bottom-1 -right-1 h-5 w-5 rounded-full border-[1.5px] border-slate-900 bg-emerald-400 flex items-center justify-center text-[9px] font-extrabold text-slate-900 shadow-sm">
            ✓
          </div>
        </div>
      </div>
    ),
  },
];

// 6 repetitions of CAROUSEL_CARDS to ensure endless cards on all screen sizes
const INFINITE_CARDS = Array.from({ length: 6 }).flatMap((_, loopIdx) =>
  CAROUSEL_CARDS.map((card) => ({
    ...card,
    loopKey: `${card.id}-loop-${loopIdx}`,
  }))
);

export function VisionFeatureSection() {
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
    container.scrollBy({ left: -320, behavior: "smooth" });
  };

  const scrollRight = () => {
    const container = scrollContainerRef.current;
    if (!container) return;
    container.scrollBy({ left: 320, behavior: "smooth" });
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
    <section className="relative overflow-hidden bg-white pt-8 pb-20 md:pb-28">
      <div className="mx-auto w-full max-w-[1540px] px-6 sm:px-10 lg:px-14">
        {/* 1. Sky Vision Hero Banner Card with SkyImggg.png (Screenshot Match) */}
        <div className="relative mx-auto w-full flex justify-center items-center">
          <div className="relative aspect-[5544/3459] w-full max-w-[1180px] max-h-[720px] h-auto flex items-center justify-center">
            <Image
              src="/SkyImggg.png"
              alt="Built for what's next"
              fill
              sizes="(max-width: 1280px) 100vw, 1180px"
              className="object-contain"
              priority
            />

            {/* Vision Statement Overlay formatted in exactly 2 lines matching Figma screenshot */}
            <div className="absolute top-[14%] sm:top-[14.5%] md:top-[15%] left-[8%] sm:left-[8.2%] md:left-[8.5%]  max-w-[84%] z-10 pointer-events-none">
              <h2 className="text-[10px] min-[420px]:text-[10px] sm:text-[17px] md:text-[20px] lg:text-[25px] xl:text-[28px] 2xl:text-[31.5px] font-bold text-white leading-[1.28] tracking-[-0.01em] [word-spacing:0.18em] drop-shadow-[0_1px_3px_rgba(0,0,0,0.15)] select-none">
                <span className="block">
                  Built for what’s next. Give your team the tools to move forward, work smarter, and achieve more.
                </span>
              </h2>
            </div>
          </div>
        </div>
      </div>

      {/* Full-Width Solid Black Border Line ABOVE "Everything You Need" section */}
      <div
        className="w-full border-t border-solid !border-black my-14 sm:my-16 md:my-20"
        style={{ borderColor: "#000000" }}
      />

      {/* 2. Section Title */}
      <div className="mx-auto w-full max-w-[1540px] px-6 sm:px-10 lg:px-14">
        <div className="text-left mb-10 md:mb-12">
          <h3 className="text-2xl sm:text-3xl md:text-[34px] font-extrabold text-slate-900 tracking-tight leading-tight">
            Everything You Need to Hire Better, Faster &amp; Smarter
          </h3>
        </div>
      </div>

      {/* 3. Carousel Row (Full-width, bleeding all the way to right edge of screen) */}
      <div className="w-full overflow-hidden [--carousel-pad:1.5rem] sm:[--carousel-pad:2.5rem] lg:[--carousel-pad:3.5rem]">
        <div
          ref={scrollContainerRef}
          onScroll={handleScroll}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUpOrLeave}
          onMouseLeave={handleMouseUpOrLeave}
          className="flex items-stretch gap-6 sm:gap-7 overflow-x-auto pb-8 pt-3 scrollbar-none scroll-smooth cursor-grab active:cursor-grabbing select-none"
          style={{
            scrollbarWidth: "none",
            msOverflowStyle: "none",
            paddingLeft: "max(var(--carousel-pad), calc((100% - 1540px) / 2 + var(--carousel-pad)))",
            paddingRight: "max(2rem, calc((100% - 1540px) / 2 + 2rem))",
          }}
        >
          {INFINITE_CARDS.map((card) => (
            <div
              key={card.loopKey}
              className="relative group shrink-0 select-none w-[270px] sm:w-[290px] h-[340px] sm:h-[365px]"
            >
              {/* Back Stacked Shadow Border Layer (Bold Solid Black) */}
              <div
                aria-hidden="true"
                style={{ border: "2.5px solid #000000" }}
                className="absolute inset-0 translate-x-[5px] translate-y-[6px] rounded-[28px] border-[2.5px] border-solid !border-black bg-transparent pointer-events-none transition-transform duration-200 group-hover:translate-x-[7px] group-hover:translate-y-[8px]"
              />

              {/* Front Main Card with Clean White Background & Bold Solid Black Border */}
              <div
                style={{ border: "2.5px solid #000000", backgroundColor: "#ffffff" }}
                className="relative h-full w-full rounded-[28px] border-[2.5px] border-solid !border-black bg-white p-7 flex flex-col justify-between transition-transform duration-200 group-hover:-translate-y-0.5"
              >
                {/* Text Header & Body */}
                <div>
                  <h4 className="text-[22px] sm:text-[24px] font-extrabold text-slate-900 tracking-tight leading-tight">
                    {card.title}
                  </h4>
                  <p className="mt-4 text-[15px] sm:text-[16px] text-slate-700 leading-[1.65] font-normal max-w-[220px]">
                    {card.description}
                  </p>
                </div>

                {/* Illustrated Doodle in Bottom Right */}
                <div className="flex justify-end pt-2">
                  {card.doodle}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Left and Right Navigation Buttons aligned with standard container */}
      <div className="mx-auto w-full max-w-[1540px] px-6 sm:px-10 lg:px-14">
        <div className="mt-3 flex justify-end items-center gap-3">
          <button
            onClick={scrollLeft}
            style={{ border: "2.5px solid #000000" }}
            className="h-11 w-11 sm:h-12 sm:w-12 rounded-full border-[2.5px] border-solid !border-black bg-[#FF9365] flex items-center justify-center text-black shadow-[3px_3px_0px_#000000] hover:brightness-95 active:translate-x-0.5 active:translate-y-0.5 transition-all"
            aria-label="Scroll previous"
          >
            <svg className="w-5 h-5 stroke-[2.5]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
          </button>
          <button
            onClick={scrollRight}
            style={{ border: "2.5px solid #000000" }}
            className="h-11 w-11 sm:h-12 sm:w-12 rounded-full border-[2.5px] border-solid !border-black bg-[#FF9365] flex items-center justify-center text-black shadow-[3px_3px_0px_#000000] hover:brightness-95 active:translate-x-0.5 active:translate-y-0.5 transition-all"
            aria-label="Scroll next"
          >
            <svg className="w-5 h-5 stroke-[2.5]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" />
            </svg>
          </button>
        </div>
      </div>

      {/* Full-Width Solid Black Border Line BELOW "Everything You Need" section */}
      <div
        className="w-full border-t border-solid !border-black my-14 sm:my-16 md:my-20"
        style={{ borderColor: "#000000" }}
      />
    </section>
  );
}
