"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { TabletDashboard } from "./live-dashboard/tablet-dashboard";
import { Eyebrow } from "./ui";

const STATS = [
  { value: "4M+", label: "Candidates Connected", dash: "#ff9f6e" },
  { value: "13K+", label: "Successful Hires", dash: "#a5a0f5" },
  { value: "98%", label: "Client Satisfaction", dash: "#9af7b8" },
  { value: "2.5x", label: "Faster Hiring", dash: "#ffd84a" },
];

const LOGOS = ["Accenture", "Humana", "TCS", "Infosys", "Wipro", "HCL", "Tech Mahindra", "Mphasis"];

export function HomeHero() {
  const router = useRouter();
  const [email, setEmail] = useState("");

  function requestDemo(e: FormEvent) {
    e.preventDefault();
    const value = email.trim();
    router.push(value ? `/book-a-demo?email=${encodeURIComponent(value)}` : "/book-a-demo");
  }

  return (
    <section className="relative isolate flex flex-col gap-16 py-10 sm:py-14">
      <div className="flex flex-col items-center gap-[30px] text-center">
        <TabletDashboard />
        <h1 className="m-0 text-[clamp(44px,6.2vw,92px)] font-extrabold leading-none tracking-[-0.045em]">
          Launch <span className="text-[#8b5cf6]">better hiring.</span>
        </h1>
        <p className="m-0 max-w-[580px] text-[clamp(17px,1.4vw,21px)] leading-[1.6] text-pretty text-[#55516a]">
          Everything you need to find, evaluate, and hire great people.
        </p>
        <form
          onSubmit={requestDemo}
          className="flex w-full max-w-[520px] items-center gap-2 rounded-full border-[1.5px] border-[#1c1a22] bg-white py-1.5 pl-[22px] pr-1 shadow-[3px_3px_0_#1c1a22]"
        >
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="What's your work email? *"
            aria-label="Work email"
            className="min-w-0 flex-1 border-0 bg-transparent text-[15px] text-[#1c1a22] outline-none placeholder:text-[#8e8a9c]"
          />
          <button
            type="submit"
            className="cursor-pointer whitespace-nowrap rounded-full bg-[#1c1a22] px-6 py-3 text-[15px] font-bold text-white transition hover:bg-black active:scale-[0.98]"
          >
            Request a Demo
          </button>
        </form>
        <div className="home-mono flex flex-wrap justify-center gap-3 text-[12px] uppercase tracking-[0.06em] text-[#6e6a7c]">
          <span>Trusted by growing teams</span>
          <span className="text-[#c9b8fb]">•</span>
          <span>Built for modern hiring</span>
          <span className="text-[#c9b8fb]">•</span>
          <span>CUS Recruit</span>
        </div>
      </div>

      <div className="mx-auto grid w-full max-w-[1000px] grid-cols-2 gap-8 text-center sm:grid-cols-4">
        {STATS.map((s) => (
          <div key={s.label} className="flex flex-col items-center gap-3">
            <span className="text-[clamp(36px,4.2vw,60px)] font-extrabold leading-none tracking-[-0.04em]">{s.value}</span>
            <span className="w-12 border-t-2 border-dashed" style={{ borderColor: s.dash }} />
            <span className="text-[15px] text-[#55516a]">{s.label}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

export function TrustedBy() {
  return (
    <section className="flex flex-col items-center gap-[22px] pb-7 pt-2">
      <div className="flex w-full items-center gap-3.5">
        <span className="h-px flex-1 bg-linear-to-r from-transparent to-[#e3dafc]" />
        <span className="home-mono whitespace-nowrap text-[11px] tracking-[0.12em] text-[#8b5cf6]">
          TRUSTED BY TEAMS BUILDING THE FUTURE.
        </span>
        <span className="h-px flex-1 bg-linear-to-l from-transparent to-[#e3dafc]" />
      </div>
      <div className="w-full overflow-hidden py-1 [mask-image:linear-gradient(90deg,transparent,#000_10%,#000_90%,transparent)]">
        <div className="home-marquee flex w-max">
          {[0, 1].map((copy) => (
            <div key={copy} className="flex gap-14 pr-14" aria-hidden={copy === 1 || undefined}>
              {LOGOS.map((name) => (
                <span
                  key={name}
                  className="shrink-0 whitespace-nowrap py-2.5 text-lg font-bold tracking-[-0.02em] text-[#a4a1ad]"
                >
                  {name}
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Intro() {
  return (
    <section className="flex flex-col items-center gap-7 py-20 text-center sm:py-[110px]">
      <Eyebrow>INTRODUCTION</Eyebrow>
      <h2 className="m-0 max-w-[980px] text-[clamp(28px,3.6vw,44px)] font-medium leading-[1.18] tracking-[-0.035em] text-pretty">
        <span className="font-bold text-[#8b5cf6]">CUS Recruit</span> helps growing companies hire faster, attract the
        right talent, build high-performing teams,{" "}
        <span className="text-[#a4a1ad]">simplify recruitment, and scale their businesses without friction.</span>
      </h2>
      <Link
        href="/product"
        className="rounded-full bg-[#8b5cf6] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#7c4dff]"
      >
        Explore CUS Recruit →
      </Link>
    </section>
  );
}
