"use client";

import { useRef } from "react";

const ANALYTICS_CARDS = [
  {
    id: "hiring-goals",
    title: "Align Your Hiring Goals",
    description:
      "Set clear recruitment goals, track progress, and keep your entire hiring team focused on what matters most.",
    bgColor: "bg-[#E6EDFD]",
    mockup: (
      <div className="relative w-full h-[158px] rounded-2xl bg-white/95 p-3.5 shadow-sm flex flex-col justify-between overflow-hidden">
        {/* Window Header */}
        <div className="flex items-center justify-between pb-1">
          <div className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-red-400" />
            <span className="h-2 w-2 rounded-full bg-yellow-400" />
            <span className="h-2 w-2 rounded-full bg-green-400" />
            <span className="text-[10.5px] font-bold text-slate-800 ml-1">Hiring Overview</span>
          </div>
        </div>

        {/* Metric Badges */}
        <div className="grid grid-cols-3 gap-1.5 text-center mt-1">
          <div className="rounded-lg bg-slate-50/80 p-1.5">
            <p className="text-[13px] font-extrabold text-slate-900 leading-none">124</p>
            <p className="text-[7.5px] text-slate-500 mt-1 leading-none">Total Candidates</p>
          </div>
          <div className="rounded-lg bg-blue-50/60 p-1.5">
            <p className="text-[13px] font-extrabold text-blue-600 leading-none">32</p>
            <p className="text-[7.5px] text-slate-500 mt-1 leading-none">Interviewed</p>
          </div>
          <div className="rounded-lg bg-emerald-50/60 p-1.5">
            <p className="text-[13px] font-extrabold text-emerald-600 leading-none">12</p>
            <p className="text-[7.5px] text-slate-500 mt-1 leading-none">Hired</p>
          </div>
        </div>

        {/* Bar Chart with Trend Arrow */}
        <div className="relative flex items-end justify-between gap-1 h-12 pt-2">
          {/* Left mini menu */}
          <div className="space-y-1 w-8">
            <div className="h-1 w-full bg-slate-200 rounded-xs" />
            <div className="h-1 w-3/4 bg-slate-200 rounded-xs" />
            <div className="h-1 w-2/3 bg-slate-200 rounded-xs" />
          </div>

          {/* Bars */}
          <div className="flex items-end gap-1.5 h-full">
            <div className="w-2.5 bg-blue-400 rounded-t h-[35%]" />
            <div className="w-2.5 bg-blue-500 rounded-t h-[50%]" />
            <div className="w-2.5 bg-blue-600 rounded-t h-[75%]" />
            <div className="w-2.5 bg-blue-700 rounded-t h-[95%]" />
          </div>

          {/* Trend arrow upward */}
          <div className="absolute right-1 bottom-2 text-blue-600">
            <svg className="w-6 h-6 stroke-[2.5]" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
            </svg>
          </div>
        </div>
      </div>
    ),
  },
  {
    id: "candidate-insights",
    title: "Capture Candidate Insights",
    description:
      "Collect feedback at every stage and discover what candidates think, feel, and experience throughout your hiring journey.",
    bgColor: "bg-[#F7E4FE]",
    mockup: (
      <div className="relative w-full h-[158px] rounded-2xl bg-white/95 p-3.5 shadow-sm flex flex-col justify-between overflow-hidden">
        {/* Candidate Profile Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-7 w-7 rounded-full bg-slate-900 flex items-center justify-center text-[10px] text-white font-bold">
              RM
            </div>
            <div>
              <p className="text-[11.5px] font-extrabold text-slate-900 leading-none">Rohan Mehta</p>
              <p className="text-[8px] text-slate-500 leading-none mt-0.5">Software Engineer</p>
            </div>
          </div>

          {/* AI Summary Badge with sparkle */}
          <div className="relative">
            <span className="inline-flex items-center gap-1 rounded-full bg-purple-100 px-2 py-0.5 text-[8.5px] font-bold text-purple-700 shadow-xs">
              ✦ AI Summary
            </span>
            {/* Spark rays */}
            <div className="absolute -top-1.5 -right-1 text-purple-500 text-[9px] font-black leading-none">
              \\
            </div>
          </div>
        </div>

        {/* Skills Tag Row */}
        <div className="flex items-center gap-1.5 mt-1.5">
          <span className="text-[8px] font-bold text-slate-400">Skills:</span>
          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[8px] font-semibold text-slate-700">React</span>
          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[8px] font-semibold text-slate-700">Node.js</span>
          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[8px] font-semibold text-slate-700">AWS</span>
        </div>

        {/* Summary Quote Box */}
        <div className="rounded-xl bg-purple-50/80 p-2.5 mt-1">
          <p className="text-[8.5px] text-slate-600 leading-tight">
            &quot;5+ years of experience in building scalable web applications with high test coverage...&quot;
          </p>
        </div>
      </div>
    ),
  },
  {
    id: "job-performance",
    title: "Optimize Job Performance",
    description:
      "Track applications, costs, and results across every channel to understand what works and improve your hiring performance.",
    bgColor: "bg-[#E5F7ED]",
    mockup: (
      <div className="relative w-full h-[158px] rounded-2xl bg-white/95 p-3.5 shadow-sm flex flex-col justify-between overflow-hidden">
        {/* Top Header with Traffic dots & Legend */}
        <div className="flex items-start justify-between pb-1">
          <div className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-red-400" />
            <span className="h-2 w-2 rounded-full bg-yellow-400" />
            <span className="h-2 w-2 rounded-full bg-green-400" />
            <span className="text-[10.5px] font-bold text-slate-800 ml-1">Applications</span>
          </div>

          {/* Legend Pill with spark doodle */}
          <div className="relative">
            <div className="rounded-lg bg-slate-50 p-1.5 text-[7px] text-slate-600 space-y-0.5 shadow-xs">
              <div className="flex items-center gap-1">
                <span className="h-1 w-1 rounded-full bg-purple-500" /> All Boards
              </div>
              <div className="flex items-center gap-1">
                <span className="h-1 w-1 rounded-full bg-blue-500" /> Referrals
              </div>
              <div className="flex items-center gap-1">
                <span className="h-1 w-1 rounded-full bg-teal-500" /> Website
              </div>
            </div>
            {/* Red spark ray */}
            <span className="absolute -top-1.5 -right-1 text-red-500 font-bold text-[8px]">
              \\
            </span>
          </div>
        </div>

        {/* Multi-stage application columns */}
        <div className="grid grid-cols-4 gap-1.5 items-end text-center h-14 pt-1">
          <div>
            <div className="h-9 w-full bg-purple-500 rounded-t flex items-center justify-center text-[7.5px] font-bold text-white">
              348
            </div>
            <p className="text-[7px] text-slate-500 mt-0.5 truncate">Applied</p>
          </div>
          <div>
            <div className="h-7 w-full bg-blue-500 rounded-t flex items-center justify-center text-[7.5px] font-bold text-white">
              132
            </div>
            <p className="text-[7px] text-slate-500 mt-0.5 truncate">Screened</p>
          </div>
          <div>
            <div className="h-5 w-full bg-teal-500 rounded-t flex items-center justify-center text-[7.5px] font-bold text-white">
              36
            </div>
            <p className="text-[7px] text-slate-500 mt-0.5 truncate">Interview</p>
          </div>
          <div>
            <div className="h-4 w-full bg-amber-500 rounded-t flex items-center justify-center text-[7.5px] font-bold text-white">
              29
            </div>
            <p className="text-[7px] text-slate-500 mt-0.5 truncate">Hired</p>
          </div>
        </div>
      </div>
    ),
  },
  {
    id: "hiring-pipeline",
    title: "Track every hiring move",
    description:
      "Monitor candidates, interviews, and progress in one place. Keep your team aligned and move the right talent forward with complete visibility.",
    bgColor: "bg-[#FEF2E4]",
    mockup: (
      <div className="relative w-full h-[158px] rounded-2xl bg-white/95 p-3.5 shadow-sm flex flex-col justify-between overflow-hidden">
        {/* Title */}
        <div className="flex items-center justify-between pb-1">
          <div className="flex items-center gap-1.5">
            <span className="text-amber-600 text-[10px] font-bold">//</span>
            <span className="text-[11px] font-extrabold text-slate-900">Hiring Pipeline</span>
          </div>
        </div>

        {/* Funnel Progress Rows */}
        <div className="space-y-1.5 mt-1">
          <div className="flex items-center justify-between text-[8px]">
            <span className="font-semibold text-slate-700 w-12">Applied</span>
            <div className="h-1.5 flex-1 bg-slate-100 rounded-full mx-2 overflow-hidden">
              <div className="h-full bg-blue-500 rounded-full w-[95%]" />
            </div>
            <span className="font-bold text-slate-800">320</span>
          </div>

          <div className="flex items-center justify-between text-[8px]">
            <span className="font-semibold text-slate-700 w-12">Screening</span>
            <div className="h-1.5 flex-1 bg-slate-100 rounded-full mx-2 overflow-hidden">
              <div className="h-full bg-purple-500 rounded-full w-[65%]" />
            </div>
            <span className="font-bold text-slate-800">124</span>
          </div>

          <div className="flex items-center justify-between text-[8px]">
            <span className="font-semibold text-slate-700 w-12">Interview</span>
            <div className="h-1.5 flex-1 bg-slate-100 rounded-full mx-2 overflow-hidden">
              <div className="h-full bg-amber-500 rounded-full w-[40%]" />
            </div>
            <span className="font-bold text-slate-800">48</span>
          </div>

          <div className="flex items-center justify-between text-[8px]">
            <span className="font-semibold text-slate-700 w-12">Offer</span>
            <div className="h-1.5 flex-1 bg-slate-100 rounded-full mx-2 overflow-hidden">
              <div className="h-full bg-cyan-500 rounded-full w-[25%]" />
            </div>
            <span className="font-bold text-slate-800">24</span>
          </div>

          <div className="flex items-center justify-between text-[8px]">
            <span className="font-semibold text-slate-700 w-12">Hired</span>
            <div className="h-1.5 flex-1 bg-slate-100 rounded-full mx-2 overflow-hidden">
              <div className="h-full bg-emerald-500 rounded-full w-[18%]" />
            </div>
            <span className="font-bold text-slate-800">18</span>
          </div>
        </div>

        {/* Sticky Note Badge */}
        <div className="absolute top-2 right-2 rotate-[6deg]">
          <span className="rounded-md bg-amber-200/90 px-2 py-0.5 text-[7.5px] font-black text-amber-900 shadow-xs">
            Keep your team aligned ↗
          </span>
        </div>
      </div>
    ),
  },
  {
    id: "find-candidates",
    title: "Find Your Best Candidates",
    description:
      "Compare candidate profiles, spot strong matches, and make confident hiring decisions with clear, actionable insights.",
    bgColor: "bg-[#E5EFFE]",
    mockup: (
      <div className="relative w-full h-[158px] rounded-2xl bg-white/95 p-3.5 shadow-sm flex flex-col justify-between overflow-hidden">
        {/* 3 Overlapping Profiles */}
        <div className="relative flex items-center justify-center h-22 mt-1">
          {/* Left profile */}
          <div className="absolute -left-1 w-14 h-16 rounded-xl bg-slate-50 p-1 opacity-70 transform -rotate-6 shadow-xs">
            <div className="h-4 w-4 rounded-full bg-slate-300 mx-auto" />
            <div className="h-1 w-8 bg-slate-200 rounded mx-auto mt-1" />
          </div>

          {/* Right profile */}
          <div className="absolute -right-1 w-14 h-16 rounded-xl bg-slate-50 p-1 opacity-70 transform rotate-6 shadow-xs">
            <div className="h-4 w-4 rounded-full bg-slate-300 mx-auto" />
            <div className="h-1 w-8 bg-slate-200 rounded mx-auto mt-1" />
          </div>

          {/* Center Main Candidate */}
          <div className="relative z-10 w-20 h-20 rounded-2xl bg-white p-2 shadow-md flex flex-col items-center justify-between">
            <div className="h-7 w-7 rounded-full bg-slate-900 flex items-center justify-center text-white text-[9px] font-bold">
              ★
            </div>
            <div className="space-y-0.5 w-full text-center">
              <div className="h-1 w-12 bg-slate-400 rounded mx-auto" />
              <div className="h-1 w-8 bg-slate-300 rounded mx-auto" />
            </div>

            {/* Checkmark Badge on Top Right */}
            <div className="absolute -top-2 -right-2 h-6 w-6 rounded-full bg-emerald-400 flex items-center justify-center shadow-sm">
              <svg className="w-3.5 h-3.5 text-slate-900 stroke-[3.5]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            </div>
          </div>
        </div>

        {/* Filter Tags */}
        <div className="flex items-center justify-center gap-1.5 mt-1">
          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[7.5px] font-semibold text-slate-700">10+ years</span>
          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[7.5px] font-semibold text-slate-700">React</span>
          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[7.5px] font-semibold text-slate-700">Product</span>
        </div>
      </div>
    ),
  },
  {
    id: "data-insights",
    title: "Make Data Work for You",
    description:
      "Create focused reports, uncover hiring trends, and turn recruitment data into insights that help your team hire smarter.",
    bgColor: "bg-[#E5F7ED]",
    mockup: (
      <div className="relative w-full h-[158px] rounded-2xl bg-white/95 p-3.5 shadow-sm flex flex-col justify-between overflow-hidden">
        {/* Top Header with Traffic dots & Growth Badge */}
        <div className="flex items-center justify-between pb-1">
          <div className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-red-400" />
            <span className="h-2 w-2 rounded-full bg-yellow-400" />
            <span className="h-2 w-2 rounded-full bg-green-400" />
          </div>

          {/* Growth Pill with spark rays */}
          <div className="relative">
            <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[8px] font-black text-emerald-800 shadow-xs inline-flex items-center gap-0.5">
              📊 +32% Faster
            </span>
            <span className="absolute -top-1.5 -right-1 text-emerald-600 font-bold text-[8px]">
              \\
            </span>
          </div>
        </div>

        {/* Donut Chart & Legend Row */}
        <div className="flex items-center justify-between gap-2 mt-1">
          {/* Custom SVG Donut Chart */}
          <div className="relative w-16 h-16 shrink-0 flex items-center justify-center">
            <svg className="w-16 h-16 transform -rotate-90" viewBox="0 0 36 36">
              {/* Purple slice */}
              <circle
                cx="18"
                cy="18"
                r="14"
                fill="transparent"
                stroke="#8B5CF6"
                strokeWidth="5"
                strokeDasharray="45 100"
                strokeDashoffset="0"
              />
              {/* Blue slice */}
              <circle
                cx="18"
                cy="18"
                r="14"
                fill="transparent"
                stroke="#3B82F6"
                strokeWidth="5"
                strokeDasharray="25 100"
                strokeDashoffset="-45"
              />
              {/* Amber slice */}
              <circle
                cx="18"
                cy="18"
                r="14"
                fill="transparent"
                stroke="#F59E0B"
                strokeWidth="5"
                strokeDasharray="18 100"
                strokeDashoffset="-70"
              />
              {/* Teal slice */}
              <circle
                cx="18"
                cy="18"
                r="14"
                fill="transparent"
                stroke="#10B981"
                strokeWidth="5"
                strokeDasharray="12 100"
                strokeDashoffset="-88"
              />
            </svg>
          </div>

          {/* Mini Legend List */}
          <div className="flex-1 space-y-0.5 text-[7.5px] text-slate-600">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1">
                <span className="h-1.5 w-1.5 rounded-full bg-purple-500" /> Applied
              </span>
              <span className="font-bold text-slate-800">348</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1">
                <span className="h-1.5 w-1.5 rounded-full bg-blue-500" /> Screened
              </span>
              <span className="font-bold text-slate-800">132</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-500" /> Interview
              </span>
              <span className="font-bold text-slate-800">36</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Hired
              </span>
              <span className="font-bold text-slate-800">20</span>
            </div>
          </div>
        </div>
      </div>
    ),
  },
];

// 6 repetitions of ANALYTICS_CARDS to ensure endless cards on all screen sizes
const INFINITE_ANALYTICS_CARDS = Array.from({ length: 6 }).flatMap((_, loopIdx) =>
  ANALYTICS_CARDS.map((card) => ({
    ...card,
    loopKey: `${card.id}-loop-${loopIdx}`,
  }))
);

export function AnalyticsFeatureSection() {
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
    <section id="platform" className="relative overflow-hidden bg-white pt-8 pb-3 sm:pb-4">
      {/* 1. Section Title aligned with standard container */}
      <div className="mx-auto w-full max-w-[1540px] px-6 sm:px-10 lg:px-14">
        <div className="text-left mb-10 md:mb-12">
          <h3 className="text-3xl sm:text-4xl md:text-[38px] font-extrabold text-slate-900 tracking-tight leading-tight">
            Analytics That Makes Data Speak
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
          {INFINITE_ANALYTICS_CARDS.map((card) => (
            <div
              key={card.loopKey}
              className={`relative group shrink-0 select-none w-[275px] sm:w-[295px] h-[350px] sm:h-[365px] rounded-[28px] ${card.bgColor} p-5.5 sm:p-6 shadow-sm flex flex-col justify-between transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl`}
            >
              {/* Top Mockup Widget */}
              <div>
                {card.mockup}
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
            className="h-11 w-11 sm:h-12 sm:w-12 rounded-full border-[1.8px] border-slate-900 bg-[#AEC6FF] flex items-center justify-center text-slate-900 shadow-[2px_2px_0px_#0f172a] hover:brightness-95 active:translate-x-0.5 active:translate-y-0.5 transition-all"
            aria-label="Scroll previous"
          >
            <svg className="w-5 h-5 stroke-[2.5]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
          </button>
          <button
            onClick={scrollRight}
            className="h-11 w-11 sm:h-12 sm:w-12 rounded-full border-[1.8px] border-slate-900 bg-[#AEC6FF] flex items-center justify-center text-slate-900 shadow-[2px_2px_0px_#0f172a] hover:brightness-95 active:translate-x-0.5 active:translate-y-0.5 transition-all"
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
