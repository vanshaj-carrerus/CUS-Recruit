"use client";

import Link from "next/link";
import { BrandLogo } from "@/components/ui/brand-logo";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

type NavDropdown = "product" | "solutions" | null;

function DashboardIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M4 5a1 1 0 011-1h4a1 1 0 011 1v5a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM14 5a1 1 0 011-1h4a1 1 0 011 1v2a1 1 0 01-1 1h-4a1 1 0 01-1-1V5zM4 15a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1H5a1 1 0 01-1-1v-4zM14 12a1 1 0 011-1h4a1 1 0 011 1v7a1 1 0 01-1 1h-4a1 1 0 01-1-1v-7z" />
    </svg>
  );
}

function CandidatesIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
    </svg>
  );
}

function BriefcaseIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
    </svg>
  );
}

function AnalyticsIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
    </svg>
  );
}

function TalentIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607zM10.5 7.5v6m3-3h-6" />
    </svg>
  );
}

function HRTeamsIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M18 18.72a9.094 9.094 0 003.741-.479 3 3 0 00-4.682-2.72m.94 3.198l.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0112 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 016 18.719m12 0a5.971 5.971 0 00-.941-3.197m0 0A5.995 5.995 0 0012 12.75a5.995 5.995 0 00-5.058 2.772m0 0a3 3 0 00-4.681 2.72 8.986 8.986 0 003.74.477m.999-3.199a5.971 5.971 0 00-.94 3.197M15 6.75a3 3 0 11-6 0 3 3 0 016 0zm6 3a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0zm-13.5 0a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0z" />
    </svg>
  );
}

function RocketIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M15.59 14.37a6 6 0 01-5.84 7.38v-4.8m5.84-2.58a14.98 14.98 0 006.16-12.12A14.98 14.98 0 009.631 8.41m5.96 5.96a14.926 14.926 0 01-5.841 2.58m-.119-8.54a6 6 0 00-7.381 5.84h4.8m2.58-5.84a14.927 14.927 0 00-2.58 5.84m2.699 2.7c-.103.021-.207.041-.311.06a15.09 15.09 0 01-2.448-2.448 14.9 14.9 0 01.06-.312m0 0L8.25 10.5m0 0L7.5 9.75" />
    </svg>
  );
}

function BuildingIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 21h16.5M4.5 3h15M5.25 3v18m13.5-18v18M9 6.75h1.5m-1.5 3h1.5m-1.5 3h1.5m3-6H15m-1.5 3H15m-1.5 3H15M9 21v-3.375c0-.621.504-1.125 1.125-1.125h3.75c.621 0 1.125.504 1.125 1.125V21" />
    </svg>
  );
}

const PRODUCT_ITEMS = [
  {
    title: "Hiring Dashboard",
    desc: "Centralized control center for hiring progress, schedules, and active workflows",
    href: "/product",
    icon: DashboardIcon,
    iconBg: "bg-blue-50 text-blue-600 border border-blue-100",
  },
  {
    title: "Candidate Manager",
    desc: "Review talent, evaluate AI match scores, and guide candidates through stages",
    href: "/product/candidate-manager",
    icon: CandidatesIcon,
    iconBg: "bg-emerald-50 text-emerald-600 border border-emerald-100",
  },
  {
    title: "Job Management",
    desc: "Publish, edit, and organize job openings across multiple distribution channels",
    href: "/product/job-management",
    icon: BriefcaseIcon,
    iconBg: "bg-amber-50 text-amber-600 border border-amber-100",
  },
  {
    title: "Recruitment Analytics",
    desc: "Funnel metrics, speed-to-hire benchmarks, and data-backed recruiting insights",
    href: "/product/recruitment-analytics",
    icon: AnalyticsIcon,
    iconBg: "bg-purple-50 text-purple-600 border border-purple-100",
  },
];

const SOLUTION_ITEMS = [
  {
    title: "Talent Acquisition",
    desc: "Source and engage qualified applicants faster with automated recruiting workflows",
    href: "/solutions/talent-acquisition",
    icon: TalentIcon,
    iconBg: "bg-indigo-50 text-indigo-600 border border-indigo-100",
  },
  {
    title: "HR Teams",
    desc: "Coordinate interviewers, scorecards, and seamless offer approvals in one space",
    href: "/solutions/hr-teams",
    icon: HRTeamsIcon,
    iconBg: "bg-sky-50 text-sky-600 border border-sky-100",
  },
  {
    title: "Startup & Growing Businesses",
    desc: "Scalable hiring tools designed to move fast without heavy setup or unnecessary bloat",
    href: "/solutions/startup",
    icon: RocketIcon,
    iconBg: "bg-rose-50 text-rose-600 border border-rose-100",
  },
  {
    title: "Enterprise Hiring",
    desc: "Secure, compliant hiring operations built for high volume and cross-team scale",
    href: "/solutions/enterprise-hiring",
    icon: BuildingIcon,
    iconBg: "bg-teal-50 text-teal-600 border border-teal-100",
  },
];

export function LandingNavbar() {
  const pathname = usePathname();
  const [activeDropdown, setActiveDropdown] = useState<NavDropdown>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const navRef = useRef<HTMLDivElement>(null);
  const isProductPage = pathname === "/product" || pathname.startsWith("/product/");
  const isSolutionPage = pathname.startsWith("/solutions");

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 15);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setActiveDropdown(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const toggleDropdown = (name: NavDropdown) => {
    setActiveDropdown((prev) => (prev === name ? null : name));
  };

  return (
    <header
      ref={navRef}
      className="sticky top-0 z-50 w-full px-6 pt-4 sm:px-10 lg:px-14"
    >
      <div
        className={`mx-auto w-full max-w-[1428px] rounded-[14px] border border-[#e7e6ec] bg-white transition-shadow duration-200 ${
          scrolled ? "shadow-[0_8px_30px_rgba(28,27,34,0.08)]" : ""
        }`}
      >
      <div className="relative flex h-[62px] w-full items-center justify-between py-2.5 pl-6 pr-2.5">
        {/* Logo */}
        <Link href="/" aria-label="CUS Recruit home" className="shrink-0 transition-opacity hover:opacity-90">
          <BrandLogo tone="light" className="h-[30px]" priority />
        </Link>

        {/* Desktop Nav Links */}
        <nav className="hidden lg:flex absolute left-1/2 -translate-x-1/2 items-center gap-9 text-[15px] font-medium text-[#5e5c68]">
          {/* Product (Hover Dropdown) */}
          <div
            className="relative"
            onMouseEnter={() => setActiveDropdown("product")}
            onMouseLeave={() => setActiveDropdown(null)}
          >
            <button
              type="button"
              onClick={() => toggleDropdown("product")}
              className={`flex items-center gap-1.5 py-2 transition-colors hover:text-[#8b5cf6] ${
                activeDropdown === "product" || isProductPage ? "text-[#8b5cf6] font-semibold" : ""
              }`}
            >
              <span>Product</span>
              <svg
                className={`h-2.5 w-2.5 transition-transform duration-200 ${activeDropdown === "product" ? "rotate-180" : ""}`}
                viewBox="0 0 10 6"
                fill="currentColor"
              >
                <path d="M0 0h10L5 6z" />
              </svg>
            </button>

            {activeDropdown === "product" && (
              <div
                className="absolute left-1/2 top-full pt-2 w-[420px] -translate-x-1/2 z-50 animate-in fade-in zoom-in-95 duration-150"
              >
                <div className="rounded-2xl border border-slate-100 bg-white p-3 shadow-2xl ring-1 ring-slate-900/5">
                  <div className="space-y-1">
                    {PRODUCT_ITEMS.map((item) => {
                      const Icon = item.icon;
                      return (
                        <Link
                          key={item.title}
                          href={item.href}
                          onClick={() => setActiveDropdown(null)}
                          aria-current={pathname === item.href ? "page" : undefined}
                          className={`group flex items-start gap-3.5 rounded-xl p-3 transition-colors ${
                            pathname === item.href ? "bg-[#f0eafe]" : "hover:bg-slate-50"
                          }`}
                        >
                          <div className={`grid h-10 w-10 shrink-0 place-content-center rounded-xl ${item.iconBg} transition-transform duration-200 group-hover:scale-105`}>
                            <Icon className="h-5 w-5" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div
                              className={`flex items-center gap-2 text-sm font-semibold leading-snug group-hover:text-[#8b5cf6] ${
                                pathname === item.href ? "text-[#8b5cf6]" : "text-slate-900"
                              }`}
                            >
                              {item.title}
                            </div>
                            <div className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                              {item.desc}
                            </div>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Solution (Hover Dropdown) */}
          <div
            className="relative"
            onMouseEnter={() => setActiveDropdown("solutions")}
            onMouseLeave={() => setActiveDropdown(null)}
          >
            <button
              type="button"
              onClick={() => toggleDropdown("solutions")}
              className={`flex items-center gap-1.5 py-2 transition-colors hover:text-[#8b5cf6] ${
                activeDropdown === "solutions" || isSolutionPage ? "text-[#8b5cf6] font-semibold" : ""
              }`}
            >
              <span>Solutions</span>
              <svg
                className={`h-2.5 w-2.5 transition-transform duration-200 ${activeDropdown === "solutions" ? "rotate-180" : ""}`}
                viewBox="0 0 10 6"
                fill="currentColor"
              >
                <path d="M0 0h10L5 6z" />
              </svg>
            </button>

            {activeDropdown === "solutions" && (
              <div
                className="absolute left-1/2 top-full pt-2 w-[430px] -translate-x-1/2 z-50 animate-in fade-in zoom-in-95 duration-150"
              >
                <div className="rounded-2xl border border-slate-100 bg-white p-3 shadow-2xl ring-1 ring-slate-900/5">
                  <div className="space-y-1">
                    {SOLUTION_ITEMS.map((item) => {
                      const Icon = item.icon;
                      return (
                        <Link
                          key={item.title}
                          href={item.href}
                          onClick={() => setActiveDropdown(null)}
                          aria-current={pathname === item.href ? "page" : undefined}
                          className={`group flex items-start gap-3.5 rounded-xl p-3 transition-colors ${
                            pathname === item.href ? "bg-[#f0eafe]" : "hover:bg-slate-50"
                          }`}
                        >
                          <div className={`grid h-10 w-10 shrink-0 place-content-center rounded-xl ${item.iconBg} transition-transform duration-200 group-hover:scale-105`}>
                            <Icon className="h-5 w-5" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div
                              className={`flex items-center gap-2 text-sm font-semibold leading-snug group-hover:text-[#8b5cf6] ${
                                pathname === item.href ? "text-[#8b5cf6]" : "text-slate-900"
                              }`}
                            >
                              {item.title}
                            </div>
                            <div className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                              {item.desc}
                            </div>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Pricing */}
          <Link
            href="/about"
            className={`transition-colors hover:text-[#8b5cf6] py-2 ${pathname === "/about" ? "text-[#8b5cf6] font-semibold" : ""}`}
          >
            About Us
          </Link>
          <Link
            href="/pricing"
            className={`transition-colors hover:text-[#8b5cf6] py-2 ${pathname === "/pricing" ? "text-[#8b5cf6] font-semibold" : ""}`}
          >
            Pricing
          </Link>
        </nav>

        {/* Right CTA */}
        <div className="hidden lg:flex items-center gap-2">
          <Link
            href="/login"
            className="rounded-[10px] px-4 py-3 text-sm font-semibold text-slate-600 transition-colors hover:text-[#8b5cf6]"
          >
            Login
          </Link>
          <Link
            href="/book-a-demo"
            className="rounded-[10px] bg-[#8b5cf6] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#7a48ee] active:scale-[0.98]"
          >
            Get Started
          </Link>
        </div>

        {/* Mobile menu button */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="lg:hidden p-2 text-slate-700 hover:text-slate-950"
          aria-label="Toggle navigation"
        >
          <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            {mobileMenuOpen ? (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            )}
          </svg>
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-[#e7e6ec] px-6 py-6 max-h-[calc(100vh-7rem)] overflow-y-auto">
          <div className="flex flex-col gap-5 text-base font-medium text-slate-800">
            {/* Product Section */}
            <div>
              <p
                className={`mb-2 px-1 text-xs font-bold uppercase tracking-wider ${
                  isProductPage ? "text-slate-900" : "text-slate-400"
                }`}
              >
                Product
              </p>
              <div className="space-y-1">
                {PRODUCT_ITEMS.map((item) => (
                  <Link
                    key={item.title}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    aria-current={pathname === item.href ? "page" : undefined}
                    className={`flex flex-col py-2 px-2.5 rounded-lg transition-colors ${
                      pathname === item.href ? "bg-[#f0eafe]" : "hover:bg-slate-50"
                    }`}
                  >
                    <span
                      className={`font-semibold text-sm ${pathname === item.href ? "text-[#8b5cf6]" : "text-slate-900"}`}
                    >
                      {item.title}
                    </span>
                    <span className="text-xs text-slate-500 mt-0.5">{item.desc}</span>
                  </Link>
                ))}
              </div>
            </div>

            {/* Solution Section */}
            <div className="pt-2 border-t border-slate-100">
              <p
                className={`mb-2 px-1 text-xs font-bold uppercase tracking-wider ${
                  isSolutionPage ? "text-slate-900" : "text-slate-400"
                }`}
              >
                Solution
              </p>
              <div className="space-y-1">
                {SOLUTION_ITEMS.map((item) => (
                  <Link
                    key={item.title}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    aria-current={pathname === item.href ? "page" : undefined}
                    className={`flex flex-col py-2 px-2.5 rounded-lg transition-colors ${
                      pathname === item.href ? "bg-[#f0eafe]" : "hover:bg-slate-50"
                    }`}
                  >
                    <span
                      className={`font-semibold text-sm ${pathname === item.href ? "text-[#8b5cf6]" : "text-slate-900"}`}
                    >
                      {item.title}
                    </span>
                    <span className="text-xs text-slate-500 mt-0.5">{item.desc}</span>
                  </Link>
                ))}
              </div>
            </div>

            {/* Pricing */}
            <Link
              href="/pricing"
              onClick={() => setMobileMenuOpen(false)}
              className="py-2.5 font-semibold text-slate-800 hover:text-blue-600 border-t border-slate-100"
            >
              Pricing
            </Link>

            {/* About Us */}
            <Link
              href="/about"
              onClick={() => setMobileMenuOpen(false)}
              className="py-2.5 font-semibold text-slate-800 hover:text-blue-600 border-t border-slate-100"
            >
              About Us
            </Link>

            <div className="pt-2 flex flex-col gap-3">
              <Link
                href="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full text-center py-2.5 font-semibold text-slate-800 rounded-xl border border-slate-200 hover:bg-slate-50"
              >
                Login
              </Link>
              <Link
                href="/book-a-demo"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full text-center py-2.5 font-semibold text-white bg-[#8b5cf6] rounded-[10px] shadow-sm hover:bg-[#7a48ee]"
              >
                Get Started
              </Link>
            </div>
          </div>
        </div>
      )}
      </div>
    </header>
  );
}
