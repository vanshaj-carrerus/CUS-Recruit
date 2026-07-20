import { Inter } from "next/font/google";

import { MarketingFooter } from "@/components/home/marketing-footer";
import { MarketingNavbar } from "@/components/home/marketing-navbar";
import { PricingQuoteForm } from "@/components/home/pricing-quote-form";

const sans = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const BENEFITS = [
  "Unlimited job postings and unlimited users",
  "Customer support for all users",
  "Over 250 features (and growing)",
  "Integration with your existing HR tech stack",
];

const BADGES = [
  { title: "High Performer", subtitle: "SMALL BUSINESS" },
  { title: "High Performer", subtitle: "ENTERPRISE" },
  { title: "Best Relationship", subtitle: "MID-MARKET" },
  { title: "Best Support", subtitle: "ENTERPRISE" },
  { title: "Leader", subtitle: "TOP RATED" },
];

function AwardBadge({ title, subtitle }: { title: string; subtitle: string }) {
  const isLongTitle = title.length > 14;

  return (
    <div
      className="group relative w-[100px] shrink-0 transition duration-300 hover:-translate-y-0.5 sm:w-[108px]"
      style={{
        filter: "drop-shadow(0 8px 16px rgba(0,0,0,0.10))",
        clipPath: "polygon(0 0, 100% 0, 100% 78%, 50% 100%, 0 78%)",
      }}
    >
      <div className="relative flex min-h-[120px] flex-col border border-black/[0.06] bg-white px-2 pb-8 pt-2 sm:min-h-[128px] sm:px-2.5 sm:pb-9">
        <div className="flex items-center justify-between gap-1 border-b border-black/[0.08] pb-1.5">
          <span className="text-[7px] font-semibold tracking-[0.06em] text-foreground/55">2026</span>
          <span className="rounded-sm bg-primary px-1 py-[2px] text-[7px] font-extrabold tracking-wide text-primary-foreground">
            CUS
          </span>
        </div>

        <div className="flex flex-1 flex-col items-center justify-center px-0.5 py-2 text-center">
          <p
            className={`font-bold leading-[1.15] tracking-tight text-foreground ${
              isLongTitle ? "text-[10px]" : title === "Leader" ? "text-[16px]" : "text-[12px]"
            }`}
          >
            {title}
          </p>
          <p className="mt-1 text-[7.5px] font-semibold uppercase tracking-[0.08em] text-foreground/55">
            {subtitle}
          </p>
        </div>

        <div className="absolute inset-x-0 bottom-0 h-[20%]">
          <div className="absolute inset-x-0 top-0 h-[40%] bg-primary/65" />
          <div className="absolute inset-x-0 top-[40%] bottom-0 bg-primary" />
        </div>
      </div>
    </div>
  );
}

export function PricingPage() {
  return (
    <div className={`theme-cus-tech ${sans.className} min-h-screen bg-background text-foreground antialiased`}>
      <MarketingNavbar />

      <main className="mx-auto max-w-[1220px] px-5 py-14 md:px-8 md:py-20 lg:py-14">
        <div className="grid items-start gap-12 lg:grid-cols-[1fr_0.92fr] lg:gap-16 xl:gap-20">
          <div className="max-w-xl lg:pt-1">
            <h1 className="text-[2.75rem] font-semibold leading-[1.08] tracking-tight text-foreground/70 md:text-[3.5rem] lg:text-[5.75rem]">
              Let us give you a quote
            </h1>
            <p className="mt-5 max-w-md text-[19px] leading-relaxed text-foreground/60 md:text-[17px]">
              CUS Tech is the all-in-one recruitment software for companies that want to grow —
              attract, hire, and onboard talent in one place.
            </p>

            <p className="mt-10 ms-2 text-[20px] font-semibold text-foreground">CUS Tech gives you</p>
            <ul className="mt-4 space-y-3.5 ms-2">
              {BENEFITS.map((item) => (
                <li key={item} className="flex items-start gap-3 text-[20px] leading-snug text-foreground/80">
                  <span className="">
                    ✓
                  </span>
                  {item}
                </li>
              ))}
            </ul>

            <div className="mt-12 ms-2 flex max-w-[460px] flex-wrap gap-3">
              {BADGES.map((badge) => (
                <AwardBadge key={`${badge.title}-${badge.subtitle}`} {...badge} />
              ))}
            </div>
          </div>

          <div className="w-full lg:pt-2">
            <PricingQuoteForm />
          </div>
        </div>
      </main>

      <MarketingFooter />
    </div>
  );
}
