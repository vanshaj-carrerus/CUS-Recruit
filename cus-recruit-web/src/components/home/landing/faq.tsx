"use client";

import { Plus } from "lucide-react";
import { useState } from "react";

import { Reveal } from "@/components/home/landing/reveal";
import { SectionHeading, Shell } from "@/components/home/landing/ui";

const FAQS = [
  {
    question: "How long does it take to get up and running?",
    answer:
      "Most teams are live the same day. Once your workspace is provisioned you invite your team, point your career page at your brand, and publish your first role. There is no implementation project and no professional-services invoice.",
  },
  {
    question: "Do we have to move our existing candidates over?",
    answer:
      "No. Plenty of teams start with their next open role and let the old spreadsheet age out naturally. If you do want your history in one place, you can bulk-import candidates and we will help you map the fields.",
  },
  {
    question: "How is this different from hiring through an agency?",
    answer:
      "An agency rents you a shortlist and charges a percentage of the salary every time. CUS Recruit gives you the pipeline itself — the candidates, the history and the process stay yours, on a flat subscription, whether you hire two people this year or fifty.",
  },
  {
    question: "What does the AI actually do?",
    answer:
      "Three concrete things: it drafts job descriptions from a short brief, it turns uploaded CVs into structured and comparable profiles, and it ranks incoming applicants against the role so the strongest candidates surface first. Every suggestion is editable — it drafts, your team decides.",
  },
  {
    question: "Who can see our candidate data?",
    answer:
      "Only your workspace. Each company is fully isolated, and within it, access is scoped by role — company admins, recruiters and interviewers each see a different slice. Candidate documents are served through authenticated routes rather than public links.",
  },
  {
    question: "Can we post to LinkedIn, Indeed and other job boards?",
    answer:
      "Job board syndication is the next major thing we are shipping. Today you publish to your own branded career site and share the link anywhere; soon you will push the same role to every board and manage them all from one dashboard.",
  },
  {
    question: "What happens to our data if we leave?",
    answer:
      "You export it, in full, whenever you want — candidates, notes, scorecards and hiring history. We do not hold your record of who you spoke to hostage.",
  },
];

function FaqItem({
  faq,
  isOpen,
  onToggle,
}: {
  faq: { question: string; answer: string };
  isOpen: boolean;
  onToggle: () => void;
}) {
  return (
    <div className="border-b border-border/60">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        className="group flex w-full items-start justify-between gap-6 py-6 text-left"
      >
        <span
          className={`ai-display text-[16px] font-semibold tracking-tight transition-colors duration-300 md:text-[17px] ${
            isOpen ? "text-foreground" : "text-foreground/75 group-hover:text-foreground"
          }`}
        >
          {faq.question}
        </span>
        <span
          className={`mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full border transition-all duration-300 ${
            isOpen
              ? "rotate-45 border-primary/45 bg-primary/15 text-primary"
              : "border-border text-foreground/40 group-hover:border-primary/35 group-hover:text-primary"
          }`}
        >
          <Plus size={14} strokeWidth={2} />
        </span>
      </button>

      <div
        className={`grid transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
        }`}
      >
        <div className="overflow-hidden">
          <p className="max-w-2xl pb-7 pr-10 text-[14px] leading-relaxed text-foreground/50">{faq.answer}</p>
        </div>
      </div>
    </div>
  );
}

export function Faq() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="faq" className="relative overflow-hidden border-t border-border/60 py-20 md:py-28">
      <Shell className="relative">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,380px)_1fr] lg:gap-20">
          <Reveal>
            <SectionHeading
              align="left"
              eyebrow="Questions"
              title="The things teams ask us"
              highlight="before they switch"
              description="If your question is not here, email us and a real person will answer it."
            />
          </Reveal>

          <Reveal delay={0.1}>
            <div>
              {FAQS.map((faq, index) => (
                <FaqItem
                  key={faq.question}
                  faq={faq}
                  isOpen={openIndex === index}
                  onToggle={() => setOpenIndex(openIndex === index ? null : index)}
                />
              ))}
            </div>
          </Reveal>
        </div>
      </Shell>
    </section>
  );
}
