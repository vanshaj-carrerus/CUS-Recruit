import Image from "next/image";
import Link from "next/link";

const FOOTER = {
  Product: [
    "Applicant tracking system",
    "Employer branding",
    "ATS for Enterprise",
    "Features",
    "Integrations",
    "Pricing",
  ],
  Resources: ["Product news", "Content hub", "Help center", "Partnerships", "API documentation"],
  Company: ["Careers", "Customers", "Contact"],
  Legal: ["Privacy Policy", "Cookie Policy", "Security & Data Protection"],
};

function BrandMark() {
  return (
    <Link href="/" className="flex items-center">
      <Image
        src="/brand/cus-tech-logo.png"
        alt="CUS Tech"
        width={48}
        height={48}
        className="h-12 w-12 object-contain"
      />
    </Link>
  );
}

export function MarketingFooter() {
  return (
    <footer className="border-t border-border bg-background pt-16 pb-10">
      <div className="mx-auto max-w-[1240px] px-5 md:px-8">
        <div className="grid gap-10 sm:grid-cols-2 md:grid-cols-5">
          {Object.entries(FOOTER).map(([group, links]) => (
            <div key={group}>
              <p className="text-xs font-semibold uppercase tracking-wide text-foreground/45">{group}</p>
              <ul className="mt-4 space-y-2.5">
                {links.map((l) => (
                  <li key={l}>
                    {l === "Pricing" ? (
                      <Link href="/pricing" className="text-sm text-foreground/65 hover:text-foreground">
                        {l}
                      </Link>
                    ) : l === "Help center" ? (
                      <Link href="/help" className="text-sm text-foreground/65 hover:text-foreground">
                        {l}
                      </Link>
                    ) : l === "Privacy Policy" ? (
                      <Link href="/privacy" className="text-sm text-foreground/65 hover:text-foreground">
                        {l}
                      </Link>
                    ) : (
                      <span className="cursor-default text-sm text-foreground/65">{l}</span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <div className="space-y-3">
            <Link
              href="mailto:support@custech.com"
              className="block rounded-2xl border border-border bg-surface p-4 transition hover:border-primary"
            >
              <p className="text-sm font-medium text-foreground">We&apos;d love to help you</p>
              <p className="mt-1 text-sm text-foreground/65">support@custech.com</p>
            </Link>
            <Link
              href="/book-a-demo"
              className="block rounded-2xl border border-border bg-surface p-4 transition hover:border-primary"
            >
              <p className="text-sm font-medium text-foreground">We&apos;d love to speak to you</p>
              <p className="mt-1 text-sm text-foreground/65">Book a demo →</p>
            </Link>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-8 border-t border-border pt-10 md:flex-row md:items-end md:justify-between">
          <div>
            <BrandMark />
            <p className="mt-3 text-lg font-medium tracking-tight">Hire smart. Grow fast.</p>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-foreground/60">
              CUS Tech empowers teams to drive talent-led growth with a candidate-first ATS.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Image
              src="/tt/6925605b055dce48dd851f87_app-store-ab0b8cede167cc62.webp"
              alt="App Store"
              width={120}
              height={40}
              className="h-10 w-auto"
            />
            <Image
              src="/tt/6925605b5107ec970e62566a_google-play-d09f9f35365c6c58.webp"
              alt="Google Play"
              width={135}
              height={40}
              className="h-10 w-auto"
            />
          </div>
        </div>
        <p className="mt-8 text-xs text-foreground/40">Copyright © CUS Tech. All rights reserved.</p>
      </div>
    </footer>
  );
}
