import type { ReactNode } from "react";
import { Briefcase, CalendarPlus, Heart, Plus } from "lucide-react";

type Props = {
  onJob: () => void;
  onMeeting: () => void;
  onNurture: () => void;
};

export function FloatingActionBar({ onJob, onMeeting, onNurture }: Props) {
  return (
    <nav className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex justify-center px-4 pb-4">
      <div className="pointer-events-auto flex items-center gap-0.5 rounded-2xl border border-border bg-surface-raised/95 p-1 panel-shadow backdrop-blur-xl">
        <ActionButton label="Job" onClick={onJob}>
          <span className="relative inline-flex">
            <Briefcase className="size-3.5" strokeWidth={1.9} />
            <Plus
              className="absolute -top-1 -right-1.5 size-2"
              strokeWidth={3}
            />
          </span>
        </ActionButton>
        <ActionButton label="Meet" onClick={onMeeting}>
          <CalendarPlus className="size-3.5" strokeWidth={1.9} />
        </ActionButton>
        <ActionButton label="Nurture" onClick={onNurture}>
          <Heart className="size-3.5" strokeWidth={1.9} />
        </ActionButton>
      </div>
    </nav>
  );
}

function ActionButton({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex min-w-[4.25rem] flex-col items-center gap-1 rounded-xl px-3 py-2 text-[9px] font-semibold tracking-[0.06em] text-muted uppercase transition hover:bg-surface-hover hover:text-fg"
    >
      {children}
      {label}
    </button>
  );
}
