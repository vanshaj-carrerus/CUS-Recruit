import Image from "next/image";

import { Shell } from "@/components/home/landing/ui";

const PARTNERS = [
  { src: "/images/partners/custech.png", alt: "CUS Tech" },
  { src: "/images/partners/careerus-solutions.png", alt: "CareerUS Solutions" },
  { src: "/images/partners/cus-interview.png", alt: "CUS Interview" },
];

const LOOP = [...PARTNERS, ...PARTNERS, ...PARTNERS, ...PARTNERS];

export function TrustStrip() {
  return (
    <section className="relative border-b border-border/60 py-12">
      <Shell>
        <p className="ai-label text-center text-foreground/30">Trusted across the CUS family of companies</p>

        <div className="ai-marquee relative mx-auto mt-7 max-w-3xl">
          <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-background to-transparent" />
          <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-background to-transparent" />

          <div
            className="ai-marquee-track items-center"
            data-direction="rtl"
            style={{ "--ai-marquee-duration": "50s" } as React.CSSProperties}
          >
            {[...LOOP, ...LOOP].map((partner, index) => (
              <div key={`${partner.alt}-${index}`} className="flex h-10 shrink-0 items-center px-8">
                <Image
                  src={partner.src}
                  alt={partner.alt}
                  width={160}
                  height={40}
                  className="h-7 w-auto max-w-[140px] object-contain opacity-40 grayscale transition"
                  unoptimized
                />
              </div>
            ))}
          </div>
        </div>
      </Shell>
    </section>
  );
}
