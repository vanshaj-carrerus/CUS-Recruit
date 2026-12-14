"use client";

import Image from "next/image";
import Link from "next/link";

const FOOTER_COLUMNS = [
  {
    heading: "Platform",
    links: [
      { label: "Product Overview", href: "/product" },
      { label: "Candidate Manager", href: "/product/candidate-manager" },
      { label: "Job Management", href: "/product/job-management" },
      { label: "Career Site Builder", href: "#platform" },
      { label: "AI Resume Screening", href: "#platform" },
      { label: "Interview Kits & Scorecards", href: "#platform" },
      { label: "Recruitment Analytics", href: "/product/recruitment-analytics" },
    ],
  },
  {
    heading: "Process",
    links: [
      { label: "Talent Acquisition", href: "/solutions/talent-acquisition" },
      { label: "HR Teams", href: "/solutions/hr-teams" },
      { label: "Startup & Growing Businesses", href: "/solutions/startup" },
      { label: "Enterprise Hiring", href: "/solutions/enterprise-hiring" },
      { label: "Engage Candidates", href: "#process" },
      { label: "Hire & Evaluate", href: "#process" },
      { label: "Seamless Onboarding", href: "#process" },
    ],
  },
  {
    heading: "Company & Trust",
    links: [
      { label: "About Us", href: "/about" },
      { label: "Pricing & Plans", href: "/pricing" },
      { label: "Book a Demo", href: "/book-a-demo" },
      { label: "Help Center", href: "/help" },
      { label: "Privacy Policy", href: "/privacy" },
    ],
  },
];

export function LandingFooter() {
  return (
    <footer className="border-t border-slate-200 bg-white py-20 text-slate-600">
      <div className="mx-auto w-full max-w-[1540px] px-6 sm:px-10 lg:px-14">
        <div className="grid grid-cols-1 gap-14 lg:grid-cols-[1.4fr_2.6fr]">
          {/* Brand Info */}
          <div>
            <Link href="/" className="inline-block transition-opacity hover:opacity-90">
              <Image
                src="/cusLogo.png"
                alt="CUS Recruit Logo"
                width={512}
                height={79}
                className="h-8 sm:h-9 md:h-10 w-auto object-contain"
                style={{ width: "auto" }}
              />
            </Link>

            <p className="mt-5 text-base leading-relaxed text-slate-500 max-w-md">
              The modern ATS designed to attract, evaluate, and hire top talent without friction.
            </p>

            <div className="mt-7">
              <Link
                href="mailto:support@cusrecruit.com"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-5 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-100 transition-colors"
              >
                <span>✉️ Talk to our team: support@cusrecruit.com</span>
              </Link>
            </div>
          </div>

          {/* Nav Columns */}
          <div className="grid grid-cols-2 gap-10 sm:grid-cols-3">
            {FOOTER_COLUMNS.map((col) => (
              <div key={col.heading}>
                <h5 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                  {col.heading}
                </h5>
                <ul className="mt-5 space-y-3.5 text-base">
                  {col.links.map((link) => (
                    <li key={link.label}>
                      <Link
                        href={link.href}
                        className="text-slate-500 hover:text-slate-950 transition-colors"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom copyright row */}
        <div className="mt-16 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-slate-100 pt-8 text-sm text-slate-400">
          <p>© {new Date().getFullYear()} CUS Recruit (CUSTECH). All rights reserved.</p>
          <div className="flex gap-8">
            <Link href="/privacy" className="hover:text-slate-600 transition-colors">
              Privacy Policy
            </Link>
            <Link href="/help" className="hover:text-slate-600 transition-colors">
              Support
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
