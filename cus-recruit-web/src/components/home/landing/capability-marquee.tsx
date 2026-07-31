import {
  BarChart3,
  Bell,
  Bot,
  Building2,
  CalendarClock,
  ClipboardCheck,
  FileSignature,
  FileText,
  Globe,
  Layers,
  Mail,
  Search,
  ShieldCheck,
  Sparkles,
  Users,
  Video,
  type LucideIcon,
} from "lucide-react";

import { Reveal } from "@/components/home/landing/reveal";
import { SectionHeading, Shell } from "@/components/home/landing/ui";

type Capability = { icon: LucideIcon; title: string; copy: string };

const ROW_ONE: Capability[] = [
  { icon: Layers, title: "Visual pipeline", copy: "Drag candidates through stages your team agreed on." },
  { icon: Globe, title: "Career site builder", copy: "Branded job pages live without a developer." },
  { icon: Sparkles, title: "AI job descriptions", copy: "A solid first draft in seconds, not an afternoon." },
  { icon: FileText, title: "Resume parsing", copy: "Structured candidate profiles from any CV format." },
  { icon: Video, title: "Zoom interviews", copy: "Launch a call straight from the candidate card." },
  { icon: ClipboardCheck, title: "Scorecards", copy: "Compare on evidence instead of who spoke loudest." },
  { icon: Users, title: "Talent pool", copy: "Keep strong runners-up warm for the next opening." },
  { icon: BarChart3, title: "Funnel analytics", copy: "See exactly where candidates drop off." },
];

const ROW_TWO: Capability[] = [
  { icon: Mail, title: "Email templates", copy: "Consistent, on-brand candidate communication." },
  { icon: CalendarClock, title: "Scheduling links", copy: "End the back-and-forth over interview times." },
  { icon: Search, title: "Deep search", copy: "Find any candidate across every role you've run." },
  { icon: ShieldCheck, title: "Role-based access", copy: "Recruiters, hiring managers and admins, scoped." },
  { icon: Building2, title: "Multi-team workspaces", copy: "Isolated data per company, one clean login." },
  { icon: Bell, title: "Stage triggers", copy: "Automatic nudges so nobody sits waiting." },
  { icon: Bot, title: "Smart screening", copy: "Strongest fits surfaced to the top of the queue." },
  { icon: FileSignature, title: "Offer management", copy: "From verbal yes to countersigned document." },
];

function CapabilityCard({ item }: { item: Capability }) {
  const Icon = item.icon;

  return (
    <article className="ai-panel ai-lift mx-2.5 flex w-[300px] shrink-0 flex-col rounded-2xl p-5">
      <span className="grid h-10 w-10 place-items-center rounded-xl border border-primary/20 bg-primary/10 text-primary">
        <Icon size={18} strokeWidth={1.75} />
      </span>
      <h3 className="ai-display mt-4 text-[15px] font-bold tracking-tight text-foreground">{item.title}</h3>
      <p className="mt-1.5 text-[13px] leading-relaxed text-foreground/45">{item.copy}</p>
    </article>
  );
}

function MarqueeRow({
  items,
  direction,
  duration,
}: {
  items: Capability[];
  direction: "ltr" | "rtl";
  duration: string;
}) {
  return (
    <div className="ai-marquee relative">
      <div
        className="ai-marquee-track py-2.5"
        data-direction={direction}
        style={{ "--ai-marquee-duration": duration } as React.CSSProperties}
      >
        {[...items, ...items].map((item, index) => (
          <CapabilityCard key={`${item.title}-${index}`} item={item} />
        ))}
      </div>
    </div>
  );
}

export function CapabilityMarquee() {
  return (
    <section className="ai-canvas-soft relative overflow-hidden border-y border-border/60 py-20 md:py-28">
      <Shell>
        <Reveal>
          <SectionHeading
            eyebrow="Everything in the box"
            title="One platform where your whole"
            highlight="hiring process lives"
            description="No bolt-ons, no separate spreadsheet, no second tool to chase people down in. Here is what you get on day one."
          />
        </Reveal>
      </Shell>

      <div className="relative mt-14">
        <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-background to-transparent md:w-32" />
        <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-background to-transparent md:w-32" />

        <MarqueeRow items={ROW_ONE} direction="ltr" duration="58s" />
        <MarqueeRow items={ROW_TWO} direction="rtl" duration="72s" />
      </div>
    </section>
  );
}
