import clsx from "clsx";
import type { CandidateStatus } from "@/lib/types";

const STYLES: Record<
  CandidateStatus,
  { text: string; bg: string; dot: string }
> = {
  Connected: {
    text: "text-success",
    bg: "bg-success/10",
    dot: "bg-success",
  },
  Sourced: {
    text: "text-info",
    bg: "bg-info/10",
    dot: "bg-info",
  },
  Lead: {
    text: "text-warning",
    bg: "bg-warning/10",
    dot: "bg-warning",
  },
  Inbox: {
    text: "text-muted",
    bg: "bg-secondary",
    dot: "bg-muted",
  },
};

export function StatusBadge({ status }: { status: CandidateStatus }) {
  const style = STYLES[status];

  return (
    <span
      className={clsx(
        "inline-flex shrink-0 items-center gap-1 rounded-full px-1.5 py-0.5 text-[10px] font-medium tracking-wide",
        style.text,
        style.bg,
      )}
    >
      <span className={clsx("status-dot", style.dot)} />
      {status}
    </span>
  );
}
