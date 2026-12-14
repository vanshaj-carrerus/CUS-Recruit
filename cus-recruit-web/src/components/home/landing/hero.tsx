"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";

const STATS = [
  { value: "4M", label: "Candidates processed" },
  { value: "13K", label: "Successful hires" },
  { value: "98%", label: "Client Satisfaction" },
  { value: "2.5x", label: "Faster Hiring" },
];

const ENTERPRISE_LOGOS = [
  {
    name: "accenture",
    svg: (
      <span className="font-bold tracking-tight text-slate-400 text-xl md:text-2xl inline-flex items-center">
        accenture<span className="text-purple-600 font-extrabold ml-0.5">&gt;</span>
      </span>
    ),
  },
  {
    name: "hp",
    svg: (
      <div className="h-9 w-9 rounded-full border border-slate-300 flex items-center justify-center font-bold italic text-slate-500 text-sm">
        hp
      </div>
    ),
  },
  {
    name: "Humana",
    svg: (
      <span className="font-semibold text-slate-500 text-xl md:text-2xl tracking-normal">
        Humana<span className="text-emerald-500 text-sm">.</span>
      </span>
    ),
  },
  {
    name: "tcs",
    svg: (
      <div className="flex flex-col text-left">
        <span className="font-extrabold text-slate-600 text-lg leading-none">tcs</span>
        <span className="text-[8.5px] uppercase tracking-wider text-slate-400 font-semibold mt-0.5">
          TATA CONSULTANCY SERVICES
        </span>
      </div>
    ),
  },
  {
    name: "TIAA",
    svg: (
      <div className="flex items-center gap-1.5">
        <span className="h-2.5 w-2.5 bg-blue-500 rounded-sm"></span>
        <span className="font-extrabold text-slate-600 text-lg tracking-wide">TIAA</span>
      </div>
    ),
  },
  {
    name: "infosys",
    svg: <span className="font-medium text-slate-500 text-xl md:text-2xl tracking-normal">Infosys</span>,
  },
  {
    name: "wipro",
    svg: (
      <div className="flex items-center gap-2">
        <span className="font-bold text-slate-600 text-xl md:text-2xl tracking-tight">wipro</span>
        <div className="flex gap-1">
          <span className="h-2 w-2 rounded-full bg-red-400" />
          <span className="h-2 w-2 rounded-full bg-yellow-400" />
          <span className="h-2 w-2 rounded-full bg-green-400" />
          <span className="h-2 w-2 rounded-full bg-blue-400" />
        </div>
      </div>
    ),
  },
  {
    name: "HCL",
    svg: <span className="font-extrabold text-slate-600 text-xl md:text-2xl tracking-wider">HCL</span>,
  },
  {
    name: "Tech Mahindra",
    svg: (
      <div className="flex flex-col text-left">
        <span className="font-bold text-slate-600 text-sm leading-none">Tech</span>
        <span className="font-bold text-slate-600 text-sm leading-none mt-0.5">Mahindra</span>
      </div>
    ),
  },
  {
    name: "Mphasis",
    svg: (
      <div className="flex items-center gap-1.5">
        <span className="text-blue-500 font-bold text-base">«</span>
        <span className="font-bold text-slate-600 text-xl tracking-tight">Mphasis</span>
      </div>
    ),
  },
];

export function Hero() {
  const router = useRouter();
  const [email, setEmail] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      router.push(`/book-a-demo?email=${encodeURIComponent(email)}`);
    } else {
      router.push(`/book-a-demo`);
    }
  };

  return (
    <section className="relative overflow-hidden bg-white pt-2 pb-12 md:pb-16">
      {/* 1. Visual Centerpiece: Large Tablet in Hands with Stylized Outline Behind */}
      <div className="mx-auto w-full max-w-[1540px] px-6 sm:px-10 lg:px-14">
        <div className="relative flex justify-center items-center">
          <div className="relative w-full max-w-[1180px] 2xl:max-w-[1260px] transition-transform duration-500 hover:scale-[1.01]">
            <Image
              src="/hero image.png"
              alt="CUS Recruit Platform Dashboard on Tablet"
              width={1600}
              height={1066}
              className="w-full h-auto object-contain"
              priority
            />
          </div>
        </div>
      </div>

      {/* 2. Main Copy Below Tablet */}
      <div className="mx-auto max-w-5xl px-6 sm:px-10 text-center mt-6 sm:mt-8 md:mt-10">
        <h1 className="text-4xl sm:text-6xl md:text-7xl font-extrabold tracking-tight text-slate-900 leading-[1.08]">
          Launch better hiring.
        </h1>
        <p className="mt-4 text-lg sm:text-xl md:text-2xl text-slate-600 font-normal max-w-3xl mx-auto leading-relaxed">
          Everything you need to find, evaluate, and hire great people.
        </p>

        {/* Email Capture Capsule with 3D Offset Solid Shadow Border */}
        <div className="relative group max-w-[520px] mx-auto mt-8 sm:mt-10">
          {/* Stacked Solid Shadow Border Layer */}
          <div
            aria-hidden="true"
            className="absolute inset-0 translate-x-[4px] translate-y-[5px] rounded-full border-2 border-slate-950 bg-slate-950 pointer-events-none transition-transform duration-200 group-hover:translate-x-[5px] group-hover:translate-y-[6px]"
          />

          {/* Front Capsule Form */}
          <form
            onSubmit={handleSubmit}
            className="relative flex items-center rounded-full border-2 border-slate-950 bg-white p-1.5 sm:p-2 transition-all"
          >
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="What's your work email? *"
              required
              className="flex-1 bg-transparent px-4 sm:px-6 py-2.5 sm:py-3 text-[15px] sm:text-base text-slate-900 placeholder:text-[#9AA5B6] placeholder:font-normal focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-full bg-black px-6 sm:px-7 py-3 sm:py-3.5 text-sm sm:text-[15px] font-bold text-white shadow-sm hover:bg-slate-900 active:scale-[0.98] transition-all whitespace-nowrap"
            >
              Request a Demo
            </button>
          </form>
        </div>

        {/* Trust Endorsement Note */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2 text-sm sm:text-base text-slate-500">
          <span>Trusted by <strong className="font-semibold text-slate-800">2500+</strong> employees at over <strong className="font-semibold text-slate-800">160</strong> organisations:</span>
          <span className="inline-flex items-center gap-1.5 font-bold text-slate-900">
            <span className="inline-block h-2.5 w-2.5 rounded-full bg-blue-500 animate-pulse" />
            CUS Recruit
          </span>
        </div>
      </div>

      {/* 4 Stats Grid with generous horizontal spacing */}
      <div className="mx-auto w-full max-w-6xl xl:max-w-7xl px-6 sm:px-10 lg:px-14 mt-14 sm:mt-18">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-10 sm:gap-14 md:gap-16 lg:gap-24 xl:gap-32">
          {STATS.map((stat) => (
            <div key={stat.label} className="text-center px-2">
              <div className="text-4xl sm:text-5xl md:text-6xl font-extrabold text-slate-900 tracking-tight">
                {stat.value}
              </div>
              <div className="mt-2 text-sm sm:text-base font-medium text-slate-500 whitespace-nowrap">
                {stat.label}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 3. Partner Logos Infinite Single-Row Slider (Marquee) */}
      <div className="mt-16 sm:mt-20 w-full overflow-hidden [mask-image:linear-gradient(to_right,transparent_0%,black_8%,black_92%,transparent_100%)]">
        <div className="animate-logo-slider flex items-center gap-12 sm:gap-16 md:gap-20 py-2">
          {/* First loop of logos */}
          {ENTERPRISE_LOGOS.map((logo, idx) => (
            <div
              key={`logo-1-${logo.name}-${idx}`}
              className="shrink-0 grayscale opacity-80 hover:grayscale-0 hover:opacity-100 transition-all duration-300 flex items-center justify-center cursor-pointer scale-105"
            >
              {logo.svg}
            </div>
          ))}

          {/* Duplicate loop for seamless infinite scroll */}
          {ENTERPRISE_LOGOS.map((logo, idx) => (
            <div
              key={`logo-2-${logo.name}-${idx}`}
              className="shrink-0 grayscale opacity-80 hover:grayscale-0 hover:opacity-100 transition-all duration-300 flex items-center justify-center cursor-pointer scale-105"
            >
              {logo.svg}
            </div>
          ))}

          {/* Triplicate loop to ensure seamless coverage on ultra-wide screens */}
          {ENTERPRISE_LOGOS.map((logo, idx) => (
            <div
              key={`logo-3-${logo.name}-${idx}`}
              className="shrink-0 grayscale opacity-80 hover:grayscale-0 hover:opacity-100 transition-all duration-300 flex items-center justify-center cursor-pointer scale-105"
            >
              {logo.svg}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
