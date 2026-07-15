import { ChevronRight } from "lucide-react";
import type { Candidate } from "@/lib/types";
import { getFullName, getInitials } from "@/lib/types";
import { StatusBadge } from "./StatusBadge";

type Props = {
  candidate: Candidate;
  onClick: () => void;
};

export function CandidateCard({ candidate, onClick }: Props) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-surface-raised"
    >
      <span
        className={`flex size-10 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold tracking-wide text-white ${candidate.avatarColor}`}
      >
        {getInitials(candidate)}
      </span>

      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-2">
          <span className="truncate text-[13px] font-semibold tracking-tight text-fg">
            {getFullName(candidate) || "Untitled"}
          </span>
          <StatusBadge status={candidate.status} />
        </span>
        <span className="mt-0.5 block truncate text-[11.5px] text-muted">
          {[candidate.department, candidate.role].filter(Boolean).join(" · ") ||
            "No role set"}
        </span>
      </span>

      <ChevronRight className="size-3.5 shrink-0 text-muted opacity-0 transition-opacity group-hover:opacity-100" />
    </button>
  );
}
