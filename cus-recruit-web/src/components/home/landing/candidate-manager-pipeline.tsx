"use client";

import type { ReactNode } from "react";

import { MONO } from "@/components/home/landing/product-ui";

const MOCK = "flex h-[200px] w-full flex-col gap-[9px] overflow-hidden rounded-2xl bg-white p-3 text-[#1c1a20] shadow-[0_10px_28px_rgba(28,26,32,.14)]";

function Head({ a, b }: { a: string; b: string }) {
  return (
    <div className="flex items-center justify-between gap-2 border-b border-[#ece9f2] pb-2">
      <span className="whitespace-nowrap text-[11px] font-bold">{a}</span>
      <span className={`${MONO} whitespace-nowrap text-[8px] tracking-[0.04em] text-[#6b6775]`}>{b}</span>
    </div>
  );
}

function Field({ label, value, dark, arrow }: { label: string; value: string; dark?: boolean; arrow?: boolean }) {
  return (
    <div
      className={`flex items-center justify-between rounded-lg px-2 py-[5px] ${
        dark ? "border-[1.5px] border-[#1c1a20]" : "border border-[#ece9f2]"
      }`}
    >
      <div className="flex flex-col">
        <span className={`${MONO} text-[6.5px] tracking-[0.04em] text-[#6b6775]`}>{label}</span>
        <span className="text-[9.5px] font-semibold">{value}</span>
      </div>
      {arrow && <span className="text-[9px]">▾</span>}
    </div>
  );
}

function Bar({ label, v }: { label: string; v: number }) {
  return (
    <div className="flex flex-col gap-[3px]">
      <div className="flex justify-between text-[9px]">
        <span>{label}</span>
        <span className="font-bold">{v / 10}/10</span>
      </div>
      <div className="h-1 rounded-full bg-[#ece6fd]">
        <div className="h-full rounded-full bg-[#8b5cf6]" style={{ width: `${v}%` }} />
      </div>
    </div>
  );
}

function Vote({ i, c, l, first }: { i: string; c: string; l: string; first?: boolean }) {
  return (
    <div className={`flex items-center gap-2 py-1 ${first ? "" : "border-t border-[#ece9f2]"}`}>
      <span
        className="flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full text-[6.5px] font-bold"
        style={{ background: c }}
      >
        {i}
      </span>
      <span className="flex-1 text-[9px]">{l}</span>
      <span className="rounded-full bg-[#e6fbea] px-2 py-0.5 text-[8px] font-bold text-[#1f7a3a]">Hire</span>
    </div>
  );
}

function Step1() {
  return (
    <div className={MOCK}>
      <Head a="New candidate" b="STEP 1 / 2" />
      <div className="flex min-h-0 flex-1 flex-col justify-between gap-[7px]">
        <Field label="FULL NAME" value="Sara Ruiz" />
        <Field label="ROLE" value="Data Analyst" dark arrow />
        <div className="flex gap-1">
          <span className="rounded-full bg-[#1c1a20] px-2 py-[3px] text-[8.5px] font-semibold text-white">LinkedIn</span>
          <span className="rounded-full bg-[#f7f5fb] px-2 py-[3px] text-[8.5px]">Referral</span>
          <span className="rounded-full bg-[#f7f5fb] px-2 py-[3px] text-[8.5px]">Website</span>
        </div>
        <span className="rounded-full bg-[#ff9e6b] py-1.5 text-center text-[9.5px] font-bold">+ Add candidate</span>
      </div>
    </div>
  );
}

function Step2() {
  return (
    <div className={MOCK}>
      <Head a="Sara Ruiz" b="PROFILE SCORE" />
      <div className="flex min-h-0 flex-1 flex-col justify-between gap-[7px]">
        <div className="flex items-center gap-3">
          <div
            className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full"
            style={{ background: "conic-gradient(#8b5cf6 0 86%, #ece6fd 86% 100%)" }}
          >
            <div className="flex h-[50px] w-[50px] flex-col items-center justify-center rounded-full bg-white">
              <span className="text-sm font-extrabold leading-none">86%</span>
              <span className={`${MONO} text-[6px] tracking-[0.04em] text-[#6b6775]`}>MATCH</span>
            </div>
          </div>
          <div className="flex min-w-0 flex-1 flex-col gap-1.5">
            <Bar label="Skills" v={90} />
            <Bar label="Experience" v={80} />
            <Bar label="Culture fit" v={80} />
          </div>
        </div>
        <div className="flex justify-between rounded-lg bg-[#f3effe] px-2 py-1.5 text-[9px]">
          <span>Recommendation</span>
          <span className="font-bold text-[#6d3fe0]">Advance ✓</span>
        </div>
      </div>
    </div>
  );
}

function Step3() {
  return (
    <div className={MOCK}>
      <Head a="Sara Ruiz" b="APP #2048" />
      <div className="flex min-h-0 flex-1 flex-col justify-between gap-[7px]">
        <div className="flex flex-col gap-[5px]">
          <div className="grid grid-cols-[auto_1fr_auto_1fr_auto_1fr_auto] items-center">
            <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#1c1a20] text-[9px] text-[#9ef5b0]">✓</span>
            <span className="h-0.5 bg-[#1c1a20]" />
            <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#1c1a20] text-[9px] text-[#9ef5b0]">✓</span>
            <span className="h-0.5 bg-[#1c1a20]" />
            <span className="h-4 w-4 rounded-full border-2 border-[#1c1a20] bg-[#9ef5b0]" />
            <span className="h-0.5 bg-[#e2dfe8]" />
            <span className="h-4 w-4 rounded-full border-2 border-[#c9c5d1]" />
          </div>
          <div className="grid grid-cols-4 text-[7.5px] text-[#6b6775]">
            <span>Applied</span>
            <span className="text-center">Screen</span>
            <span className="text-center font-bold text-[#1c1a20]">Interview</span>
            <span className="text-right">Offer</span>
          </div>
        </div>
        <div className="flex flex-col">
          {[
            ["Interview booked", "Nov 12"],
            ["Screening passed", "Nov 8"],
          ].map(([a, b]) => (
            <div key={a} className="flex justify-between border-t border-[#ece9f2] py-[5px] text-[9px]">
              <span>{a}</span>
              <span className="text-[#6b6775]">{b}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function Step4() {
  return (
    <div className={MOCK}>
      <Head a="Change stage" b="SARA RUIZ" />
      <div className="flex min-h-0 flex-1 flex-col justify-between gap-[7px]">
        <Field label="CURRENT" value="Screening" dark arrow />
        <div className="flex flex-col text-[9px]">
          <span className="px-2 py-1 text-[#6b6775]">Applied</span>
          <span className="px-2 py-1 text-[#6b6775] line-through">Screening</span>
          <span className="flex justify-between rounded-[7px] bg-[#1c1a20] px-2 py-[5px] font-semibold text-white">
            <span>Interview</span>
            <span className="text-[#ffef9f]">●</span>
          </span>
          <span className="px-2 py-1 text-[#6b6775]">Offer</span>
        </div>
      </div>
    </div>
  );
}

function Step5() {
  return (
    <div className={MOCK}>
      <Head a="Omar Bakr · Product Manager" b="FINAL DECISION" />
      <div className="flex min-h-0 flex-1 flex-col justify-between gap-[7px]">
        <div className="flex flex-col">
          <Vote i="HR" c="#a99cf0" l="Hiring manager" first />
          <Vote i="TL" c="#ffef9f" l="Team lead" />
          <Vote i="CT" c="#ff9e6b" l="CTO" />
        </div>
        <div className="flex justify-between rounded-lg bg-[#1c1a20] px-[9px] py-1.5 text-[9px] text-white">
          <span className="font-semibold">Offer letter sent</span>
          <span className="font-bold text-[#9ef5b0]">✓ Hired</span>
        </div>
      </div>
    </div>
  );
}

const STEPS: { t: string; c: string; mock: ReactNode; pos: string; badge: string }[] = [
  { t: "Add Candidate", c: "#ff9e6b", mock: <Step1 />, pos: "lg:col-[1] lg:row-[1/span_2]", badge: "lg:row-[1]" },
  { t: "Review Profile", c: "#a99cf0", mock: <Step2 />, pos: "lg:col-[3] lg:row-[2/span_2]", badge: "lg:row-[2]" },
  { t: "Track Application", c: "#9ef5b0", mock: <Step3 />, pos: "lg:col-[1] lg:row-[3/span_2]", badge: "lg:row-[3]" },
  { t: "Update Hiring Stage", c: "#ffef9f", mock: <Step4 />, pos: "lg:col-[3] lg:row-[4/span_2]", badge: "lg:row-[4]" },
  { t: "Move to Decision", c: "#ff9a9a", mock: <Step5 />, pos: "lg:col-[1] lg:row-[5/span_2]", badge: "lg:row-[5]" },
];

export function CandidateManagerPipelineSection() {
  return (
    <section className="px-6 py-16 sm:px-10 lg:px-14 lg:py-24">
      <div className="mx-auto flex max-w-[1428px] flex-col gap-10">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="flex max-w-[620px] flex-col gap-4">
            <span className={`${MONO} text-[11px] tracking-[0.12em] text-[#8b5cf6]`}>
              ● HOW IT FITS INTO YOUR WORKFLOW
            </span>
            <h2 className="text-[clamp(2.1rem,4vw,3rem)] font-bold leading-[1.02] tracking-[-0.04em]">
              Keep every candidate moving through <span className="text-[#8b5cf6]">the pipeline.</span>
            </h2>
          </div>
          <p className="max-w-[360px] text-sm leading-[1.6] text-[#6b6775]">
            Follow candidate information and application progress from the first submission through
            each hiring stage.
          </p>
        </div>

        <div className="relative mx-auto mt-6 flex w-full max-w-[980px] flex-col gap-8 lg:grid lg:grid-cols-[minmax(0,1fr)_80px_minmax(0,1fr)] lg:auto-rows-[minmax(120px,auto)] lg:gap-y-20">
          <div
            aria-hidden="true"
            className="hidden justify-self-center lg:col-[2] lg:row-[1/span_6] lg:block lg:w-0.5"
            style={{
              background: "repeating-linear-gradient(180deg,#1c1a20 0 6px,transparent 6px 12px)",
            }}
          />
          {STEPS.map((s, i) => {
            const left = i % 2 === 0;
            return (
              <div key={s.t} className="contents">
                <div
                  aria-hidden="true"
                  className={`hidden h-0 w-1/2 self-start border-t-2 border-[#1c1a20] lg:col-[2] lg:mt-[39px] lg:block ${s.badge} ${
                    left ? "justify-self-start" : "justify-self-end"
                  }`}
                />
                <div
                  aria-hidden="true"
                  className={`${MONO} relative hidden h-[38px] w-[38px] items-center justify-center self-start justify-self-center rounded-full border-2 border-[#1c1a20] text-[11px] font-bold shadow-[0_0_0_6px_#fff] lg:col-[2] lg:mt-5 lg:flex ${s.badge}`}
                  style={{ background: s.c }}
                >
                  0{i + 1}
                </div>
                <div
                  className={`flex flex-col rounded-3xl border-[1.5px] border-[#1c1a20] bg-white p-2 ${s.pos}`}
                  style={{ boxShadow: `6px 6px 0 ${s.c}` }}
                >
                  <div
                    className="flex flex-1 items-center justify-center rounded-[17px] p-5"
                    style={{ background: s.c }}
                  >
                    <div className="w-full max-w-[260px]">{s.mock}</div>
                  </div>
                  <div className="flex items-center justify-between gap-3 px-2.5 pb-2 pt-3.5">
                    <div className="flex min-w-0 flex-col gap-1">
                      <span className={`${MONO} text-[10px] tracking-[0.1em] text-[#6b6775]`}>
                        STEP 0{i + 1} / 05
                      </span>
                      <span className="text-xl font-semibold leading-[1.15] tracking-[-0.02em]">{s.t}</span>
                    </div>
                    <span className="flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-full bg-[#1c1a20] text-sm text-white">
                      {i === 4 ? "✓" : "→"}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
