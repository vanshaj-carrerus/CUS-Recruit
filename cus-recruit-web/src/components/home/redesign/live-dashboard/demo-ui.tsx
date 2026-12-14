"use client";

import { Check, Download, Mail, MapPin, Clock, Phone, Search, Video, X } from "lucide-react";
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { CANDIDATES, STAGE_STYLE, type Candidate, type Stage } from "./data";

/* Popups, slide-in panels and toasts that live *inside* the tablet screen.
   The dashboard is rendered inside a CSS-transformed box, so `fixed` and `absolute`
   overlays are contained by that box and never escape onto the page. */

type ModalSpec = { title: string; subtitle?: string; body: ReactNode; width?: number };

type DemoApi = {
  toast: (msg: string) => void;
  modal: (m: ModalSpec) => void;
  closeModal: () => void;
  candidate: (c: Candidate) => void;
  go: (view: string) => void;
};

const DemoCtx = createContext<DemoApi | null>(null);

export function useDemo() {
  const ctx = useContext(DemoCtx);
  if (!ctx) throw new Error("useDemo must be used inside <DemoProvider>");
  return ctx;
}

export function DemoProvider({ go, children }: { go: (view: string) => void; children: ReactNode }) {
  const [modal, setModal] = useState<ModalSpec | null>(null);
  const [cand, setCand] = useState<Candidate | null>(null);
  const [toasts, setToasts] = useState<{ id: number; msg: string }[]>([]);
  const nextId = useRef(0);

  const toast = useCallback((msg: string) => {
    const id = ++nextId.current;
    setToasts((t) => [...t.slice(-2), { id, msg }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 2600);
  }, []);

  const api = useMemo<DemoApi>(
    () => ({
      toast,
      modal: (m) => {
        setCand(null);
        setModal(m);
      },
      closeModal: () => setModal(null),
      candidate: (c) => {
        setModal(null);
        setCand(c);
      },
      go: (view) => {
        setModal(null);
        setCand(null);
        go(view);
      },
    }),
    [toast, go],
  );

  return (
    <DemoCtx.Provider value={api}>
      {children}

      {modal && (
        <div
          className="home-fade-in absolute inset-0 z-40 flex items-center justify-center bg-[#0f172a]/40"
          onClick={() => setModal(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="home-pop-in max-h-[92%] overflow-hidden rounded-[20px] bg-white p-[22px] shadow-[0_30px_60px_rgba(16,24,40,0.25)]"
            style={{ width: modal.width ?? 440 }}
          >
            <div className="mb-[16px] flex items-start justify-between gap-[12px]">
              <div>
                <div className="text-[17px] font-bold tracking-[-0.02em]">{modal.title}</div>
                {modal.subtitle && <div className="mt-[2px] text-[11.5px] text-[#667085]">{modal.subtitle}</div>}
              </div>
              <IconButton label="Close" onClick={() => setModal(null)}>
                <X size={15} />
              </IconButton>
            </div>
            {modal.body}
          </div>
        </div>
      )}

      {cand && <CandidateDrawer key={cand.name} candidate={cand} onClose={() => setCand(null)} />}

      <div className="pointer-events-none absolute bottom-[24px] left-1/2 z-50 flex -translate-x-1/2 flex-col items-center gap-[8px]">
        {toasts.map((t) => (
          <div
            key={t.id}
            className="home-toast-in flex items-center gap-[10px] whitespace-nowrap rounded-full bg-[#111827] py-[10px] pl-[10px] pr-[18px] text-[12px] font-semibold text-white shadow-[0_14px_30px_rgba(16,24,40,0.3)]"
          >
            <span className="flex h-[20px] w-[20px] items-center justify-center rounded-full bg-[#12b76a]">
              <Check size={12} strokeWidth={3} />
            </span>
            {t.msg}
          </div>
        ))}
      </div>
    </DemoCtx.Provider>
  );
}

/* ── Buttons & menus ──────────────────────────────────────────────── */

type BtnVariant = "dark" | "light" | "purple" | "soft";

const BTN: Record<BtnVariant, string> = {
  dark: "bg-[#111827] text-white hover:bg-black",
  light: "bg-white text-[#344054] ring-1 ring-[#e4e7ec] hover:bg-[#f9fafb] hover:ring-[#d0d5dd]",
  purple: "bg-[#8b5cf6] text-white hover:bg-[#7c3aed]",
  soft: "bg-[#f2f4f7] text-[#111827] hover:bg-[#e4e7ec]",
};

export function Btn({
  variant = "dark",
  onClick,
  children,
  className = "",
}: {
  variant?: BtnVariant;
  onClick?: () => void;
  children: ReactNode;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex cursor-pointer items-center justify-center gap-[6px] rounded-full px-[15px] py-[8px] text-[11.5px] font-semibold transition-all duration-150 active:scale-[0.96] ${BTN[variant]} ${className}`}
    >
      {children}
    </button>
  );
}

export function IconButton({ label, onClick, children }: { label: string; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="flex h-[28px] w-[28px] cursor-pointer items-center justify-center rounded-full text-[#667085] transition hover:bg-[#f2f4f7] hover:text-[#111827] active:scale-90"
    >
      {children}
    </button>
  );
}

export function Dropdown({
  button,
  children,
  align = "right",
  width = 190,
}: {
  button: (open: boolean) => ReactNode;
  children: (close: () => void) => ReactNode;
  align?: "left" | "right";
  width?: number;
}) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <div className="relative">
      <button type="button" onClick={() => setOpen((o) => !o)} className="cursor-pointer">
        {button(open)}
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-30" onClick={close} />
          <div
            className={`home-pop-in absolute top-[calc(100%+6px)] z-40 rounded-[12px] bg-white p-[6px] shadow-[0_16px_40px_rgba(16,24,40,0.16)] ring-1 ring-[#eef0f4] ${align === "right" ? "right-0 origin-top-right" : "left-0 origin-top-left"}`}
            style={{ width }}
          >
            {children(close)}
          </div>
        </>
      )}
    </div>
  );
}

export function MenuItem({ children, onClick, active = false }: { children: ReactNode; onClick: () => void; active?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex w-full cursor-pointer items-center gap-[8px] rounded-[8px] px-[10px] py-[7px] text-left text-[11.5px] font-medium transition-colors ${active ? "bg-[#f5f3ff] text-[#7c3aed]" : "text-[#344054] hover:bg-[#f9fafb]"}`}
    >
      {children}
      {active && <Check size={13} className="ml-auto" />}
    </button>
  );
}

function Avatar({ c, size }: { c: Candidate; size: number }) {
  return (
    <span
      className="flex shrink-0 items-center justify-center rounded-full font-bold text-white"
      style={{ width: size, height: size, fontSize: Math.round(size * 0.34), background: c.tint }}
    >
      {c.initials}
    </span>
  );
}

function FieldBox({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-[5px]">
      <span className="text-[10.5px] font-semibold text-[#344054]">{label}</span>
      <span className="flex h-[34px] items-center rounded-[10px] bg-white px-[12px] text-[11.5px] ring-1 ring-[#e4e7ec]">{children}</span>
    </div>
  );
}

/* ── Candidate slide-in panel ─────────────────────────────────────── */

const STAGES: Stage[] = ["New", "Screening", "Interview", "Offer", "Hired"];

function CandidateDrawer({ candidate: c, onClose }: { candidate: Candidate; onClose: () => void }) {
  const { toast, modal } = useDemo();
  const [stage, setStage] = useState<Stage>(c.stage);
  const idx = STAGES.indexOf(stage);
  const s = STAGE_STYLE[stage];

  return (
    <div className="home-fade-in absolute inset-0 z-40 bg-[#0f172a]/25" onClick={onClose}>
      <aside
        onClick={(e) => e.stopPropagation()}
        className="home-slide-in absolute bottom-0 right-0 top-0 flex w-[400px] flex-col gap-[16px] overflow-hidden bg-white p-[22px] shadow-[-20px_0_50px_rgba(16,24,40,0.18)]"
      >
        <div className="flex items-center justify-between">
          <span className="text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[#98a2b3]">Candidate profile</span>
          <IconButton label="Close" onClick={onClose}>
            <X size={15} />
          </IconButton>
        </div>

        <div className="flex items-center gap-[14px]">
          <Avatar c={c} size={54} />
          <div className="min-w-0 flex-1">
            <div className="text-[18px] font-bold tracking-[-0.02em]">{c.name}</div>
            <div className="text-[12px] text-[#667085]">{c.role}</div>
            <div className="mt-[6px] flex gap-[12px] text-[10.5px] text-[#667085]">
              <span className="flex items-center gap-[4px]">
                <MapPin size={11} /> {c.location}
              </span>
              <span className="flex items-center gap-[4px]">
                <Clock size={11} /> {c.experience}
              </span>
            </div>
          </div>
          <span
            className="flex h-[54px] w-[54px] items-center justify-center rounded-full"
            style={{ background: `conic-gradient(#8b5cf6 ${c.match}%, #f2f4f7 0)` }}
          >
            <span className="flex h-[44px] w-[44px] flex-col items-center justify-center rounded-full bg-white leading-none">
              <span className="text-[14px] font-bold">{c.match}%</span>
              <span className="text-[7px] font-semibold text-[#98a2b3]">MATCH</span>
            </span>
          </span>
        </div>

        <div className="flex gap-[8px]">
          <Btn variant="soft" onClick={() => toast(`Email draft opened for ${c.name.split(" ")[0]}`)}>
            <Mail size={13} /> Email
          </Btn>
          <Btn variant="soft" onClick={() => toast(`Calling ${c.name.split(" ")[0]}…`)}>
            <Phone size={13} /> Call
          </Btn>
          <Btn variant="soft" onClick={() => modal({ title: "Resume", subtitle: `${c.name} · ${c.role}`, body: <ResumeBody c={c} />, width: 460 })}>
            Resume
          </Btn>
        </div>

        <div>
          <div className="mb-[10px] flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#344054]">Pipeline stage</span>
            <span key={stage} className="home-pop-in rounded-full px-[9px] py-[3px] text-[10px] font-semibold" style={{ background: s.bg, color: s.fg }}>
              {stage}
            </span>
          </div>
          <div className="flex items-center">
            {STAGES.map((st, i) => (
              <div key={st} className="flex flex-1 flex-col items-center gap-[5px]">
                <div className="flex w-full items-center">
                  <span className={`h-[2px] flex-1 ${i === 0 ? "opacity-0" : i <= idx ? "bg-[#8b5cf6]" : "bg-[#eaecf0]"}`} />
                  <span
                    className={`flex h-[20px] w-[20px] items-center justify-center rounded-full text-[9px] font-bold transition-colors duration-300 ${i <= idx ? "bg-[#8b5cf6] text-white" : "bg-[#f2f4f7] text-[#98a2b3]"}`}
                  >
                    {i < idx ? <Check size={11} strokeWidth={3} /> : i + 1}
                  </span>
                  <span className={`h-[2px] flex-1 ${i === STAGES.length - 1 ? "opacity-0" : i < idx ? "bg-[#8b5cf6]" : "bg-[#eaecf0]"}`} />
                </div>
                <span className={`text-[9.5px] font-medium ${i <= idx ? "text-[#111827]" : "text-[#98a2b3]"}`}>{st}</span>
              </div>
            ))}
          </div>
        </div>

        <div>
          <span className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#344054]">Skills</span>
          <div className="mt-[8px] flex flex-wrap gap-[6px]">
            {c.tags.map((t) => (
              <span key={t} className="rounded-[6px] bg-[#f2f4f7] px-[8px] py-[4px] text-[10.5px] font-medium text-[#475467]">
                {t}
              </span>
            ))}
          </div>
        </div>

        <div className="rounded-[14px] bg-[#f9fafb] p-[14px]">
          <div className="flex items-center gap-[6px] text-[11px] font-bold">✨ AI summary</div>
          <p className="mt-[5px] text-[11px] leading-[1.55] text-[#475467]">
            Strong {c.tags[0]} background with {c.experience} of experience. Communicates clearly and matches{" "}
            {c.match}% of the role requirements. Recommended for the next round.
          </p>
        </div>

        <div className="mt-auto flex gap-[8px]">
          <Btn
            variant="light"
            className="flex-1 py-[10px]"
            onClick={() => modal({ title: "Schedule interview", subtitle: `With ${c.name}`, body: <MeetingBody who={c.name} />, width: 440 })}
          >
            Schedule interview
          </Btn>
          <Btn
            variant="purple"
            className="flex-1 py-[10px]"
            onClick={() => {
              if (idx >= STAGES.length - 1) {
                toast(`${c.name.split(" ")[0]} is already hired 🎉`);
                return;
              }
              const next = STAGES[idx + 1];
              setStage(next);
              toast(`${c.name.split(" ")[0]} moved to ${next}`);
            }}
          >
            {idx >= STAGES.length - 1 ? "Hired 🎉" : `Move to ${STAGES[idx + 1]}`}
          </Btn>
        </div>
      </aside>
    </div>
  );
}

/* ── Modal bodies (reused across views) ───────────────────────────── */

export function ResumeBody({ c }: { c: Candidate }) {
  const { toast, closeModal } = useDemo();
  return (
    <div className="flex flex-col gap-[14px]">
      <div className="rounded-[14px] p-[18px] ring-1 ring-[#eaecf0]">
        <div className="flex items-center gap-[12px] border-b border-[#f2f4f7] pb-[12px]">
          <Avatar c={c} size={40} />
          <div>
            <div className="text-[14px] font-bold">{c.name}</div>
            <div className="text-[10.5px] text-[#667085]">
              {c.role} · {c.location} · {c.experience}
            </div>
          </div>
        </div>
        {["Experience", "Education"].map((h, i) => (
          <div key={h} className="mt-[12px]">
            <div className="text-[10px] font-bold uppercase tracking-[0.08em] text-[#8b5cf6]">{h}</div>
            <div className="mt-[6px] flex flex-col gap-[5px]">
              {[100, 92, 70 - i * 20].map((w, j) => (
                <span key={j} className="h-[6px] rounded-full bg-[#eaecf0]" style={{ width: `${w}%` }} />
              ))}
            </div>
          </div>
        ))}
        <div className="mt-[12px] flex flex-wrap gap-[5px]">
          {c.tags.map((t) => (
            <span key={t} className="rounded-[6px] bg-[#f5f3ff] px-[7px] py-[3px] text-[10px] font-medium text-[#7c3aed]">
              {t}
            </span>
          ))}
        </div>
      </div>
      <div className="flex justify-end gap-[8px]">
        <Btn variant="light" onClick={closeModal}>
          Close
        </Btn>
        <Btn
          onClick={() => {
            closeModal();
            toast("Resume downloaded");
          }}
        >
          <Download size={13} /> Download PDF
        </Btn>
      </div>
    </div>
  );
}

const SLOTS = ["10:00", "11:30", "14:00", "16:30"];
const DAYS = ["Mon 16", "Tue 17", "Wed 18", "Thu 19"];

export function MeetingBody({ who = "Aarav Sharma" }: { who?: string }) {
  const { toast, closeModal } = useDemo();
  const [day, setDay] = useState(1);
  const [slot, setSlot] = useState(0);
  return (
    <div className="flex flex-col gap-[14px]">
      <FieldBox label="Title">Interview — {who}</FieldBox>
      <div>
        <span className="text-[10.5px] font-semibold text-[#344054]">Day</span>
        <div className="mt-[5px] grid grid-cols-4 gap-[6px]">
          {DAYS.map((d, i) => (
            <button
              key={d}
              type="button"
              onClick={() => setDay(i)}
              className={`cursor-pointer rounded-[10px] py-[8px] text-[11px] font-semibold transition ${i === day ? "bg-[#8b5cf6] text-white" : "bg-[#f9fafb] text-[#475467] hover:bg-[#f2f4f7]"}`}
            >
              {d}
            </button>
          ))}
        </div>
      </div>
      <div>
        <span className="text-[10.5px] font-semibold text-[#344054]">Time · 45 min video call</span>
        <div className="mt-[5px] grid grid-cols-4 gap-[6px]">
          {SLOTS.map((s, i) => (
            <button
              key={s}
              type="button"
              onClick={() => setSlot(i)}
              className={`cursor-pointer rounded-[10px] py-[8px] text-[11px] font-semibold ring-1 transition ${i === slot ? "bg-[#f5f3ff] text-[#7c3aed] ring-[#c4b5fd]" : "text-[#475467] ring-[#e4e7ec] hover:bg-[#f9fafb]"}`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>
      <div className="flex items-center gap-[8px] rounded-[10px] bg-[#f9fafb] px-[12px] py-[9px] text-[11px] text-[#475467]">
        <Video size={14} className="text-[#8b5cf6]" /> Google Meet link will be added automatically
      </div>
      <div className="flex justify-end gap-[8px]">
        <Btn variant="light" onClick={closeModal}>
          Cancel
        </Btn>
        <Btn
          variant="purple"
          onClick={() => {
            closeModal();
            toast(`Meeting scheduled · ${DAYS[day]}, ${SLOTS[slot]}`);
          }}
        >
          Schedule meeting
        </Btn>
      </div>
    </div>
  );
}

const PIPE_COLS: Stage[] = ["New", "Screening", "Interview", "Offer"];

export function PipelineBody() {
  const { candidate } = useDemo();
  return (
    <div className="grid grid-cols-4 gap-[10px]">
      {PIPE_COLS.map((col) => {
        const list = CANDIDATES.filter((c) => c.stage === col);
        const s = STAGE_STYLE[col];
        return (
          <div key={col} className="flex min-h-[300px] flex-col gap-[8px] rounded-[14px] bg-[#f9fafb] p-[10px]">
            <div className="flex items-center justify-between px-[2px]">
              <span className="text-[11.5px] font-bold">{col}</span>
              <span className="rounded-full px-[7px] py-[1px] text-[10px] font-semibold" style={{ background: s.bg, color: s.fg }}>
                {list.length}
              </span>
            </div>
            {list.map((c) => (
              <button
                key={c.name}
                type="button"
                onClick={() => candidate(c)}
                className="flex cursor-pointer flex-col gap-[6px] rounded-[10px] bg-white p-[10px] text-left shadow-[0_1px_2px_rgba(16,24,40,0.06)] ring-1 ring-[#eef0f4] transition hover:-translate-y-[2px] hover:shadow-[0_8px_18px_rgba(16,24,40,0.1)]"
              >
                <div className="flex items-center gap-[8px]">
                  <Avatar c={c} size={24} />
                  <span className="truncate text-[11px] font-bold">{c.name}</span>
                </div>
                <span className="truncate text-[10px] text-[#667085]">{c.role}</span>
                <span className="h-[4px] overflow-hidden rounded-full bg-[#f2f4f7]">
                  <span className="block h-full rounded-full bg-[#8b5cf6]" style={{ width: `${c.match}%` }} />
                </span>
              </button>
            ))}
          </div>
        );
      })}
    </div>
  );
}

const QUICK_PAGES = [
  { label: "Dashboard", view: "dashboard" },
  { label: "Review applications", view: "applications" },
  { label: "Analytics", view: "analytics" },
  { label: "Career site", view: "career" },
];

export function CommandPalette() {
  const { candidate, go } = useDemo();
  return (
    <div className="flex flex-col gap-[12px]">
      <div className="flex h-[40px] items-center gap-[8px] rounded-[12px] bg-[#f9fafb] px-[12px] text-[12px] ring-1 ring-[#c4b5fd]">
        <Search size={14} className="text-[#8b5cf6]" />
        <span className="text-[#111827]">a</span>
        <span className="home-caret h-[15px] w-[1.5px] bg-[#8b5cf6]" />
      </div>
      <div>
        <div className="mb-[6px] text-[10px] font-semibold uppercase tracking-[0.08em] text-[#98a2b3]">Candidates</div>
        {CANDIDATES.slice(0, 3).map((c) => (
          <MenuItem key={c.name} onClick={() => candidate(c)}>
            <Avatar c={c} size={22} />
            <span className="font-semibold text-[#111827]">{c.name}</span>
            <span className="text-[#98a2b3]">· {c.role}</span>
          </MenuItem>
        ))}
      </div>
      <div>
        <div className="mb-[6px] text-[10px] font-semibold uppercase tracking-[0.08em] text-[#98a2b3]">Pages</div>
        {QUICK_PAGES.map((p) => (
          <MenuItem key={p.view} onClick={() => go(p.view)}>
            <span className="text-[#98a2b3]">→</span> {p.label}
          </MenuItem>
        ))}
      </div>
    </div>
  );
}
