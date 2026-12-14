"use client";

import {
  Bell,
  ChartColumn,
  CirclePlus,
  ClipboardList,
  CreditCard,
  Globe,
  House,
  IdCard,
  LogOut,
  Search,
  Settings,
  UserRound,
  Users,
  type LucideIcon,
} from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState, type ComponentType } from "react";

import { jakarta } from "@/components/home/landing/product-ui";

import { CommandPalette, DemoProvider, Dropdown, MeetingBody, MenuItem, PipelineBody, useDemo } from "./demo-ui";
import {
  AnalyticsView,
  ApplicationsView,
  CandidatesView,
  CareerSiteView,
  DashboardView,
  PostRoleView,
  TeamView,
} from "./views";

/** The dashboard is designed at this size and scaled to fit the tablet screen. */
const SCREEN_W = 1280;
const SCREEN_H = 818;

/**
 * Position of the transparent screen inside /home/hero-tablet-frame.png (1600×1076),
 * padded a few px so the dashboard tucks under the bezel.
 */
const SCREEN_BOX = {
  left: `${(345 / 1600) * 100}%`,
  top: `${(206 / 1076) * 100}%`,
  width: `${(945 / 1600) * 100}%`,
  height: `${(604 / 1076) * 100}%`,
};

/** How long the logo splash stays up, and how long it takes to fade out. */
const SPLASH_MS = 1100;
const SPLASH_FADE_MS = 450;

type NavItem ={ id: string; label: string; icon: LucideIcon; View: ComponentType };

const NAV: NavItem[] = [
  { id: "dashboard", label: "Dashboard", icon: House, View: DashboardView },
  { id: "applications", label: "Review applications", icon: ClipboardList, View: ApplicationsView },
  { id: "post", label: "Post a new role", icon: CirclePlus, View: PostRoleView },
  { id: "candidates", label: "Browse candidates", icon: Users, View: CandidatesView },
  { id: "analytics", label: "Analytics", icon: ChartColumn, View: AnalyticsView },
  { id: "team", label: "Team", icon: IdCard, View: TeamView },
  { id: "career", label: "Career site", icon: Globe, View: CareerSiteView },
];

const TOP_BTN =
  "cursor-pointer rounded-full px-[14px] py-[7px] text-[10.5px] font-semibold transition-all duration-150 active:scale-95";

function TopBar({ go }: { go: (id: string) => void }) {
  const { modal, toast } = useDemo();
  return (
    <header className="flex h-[68px] shrink-0 items-center justify-end gap-[8px] bg-white pl-[20px] pr-[34px] pt-[8px]">
      <button
        type="button"
        onClick={() => modal({ title: "Hiring pipeline", subtitle: "Click any candidate to open their profile", body: <PipelineBody />, width: 780 })}
        className={`${TOP_BTN} bg-[#9365FF] text-white hover:bg-[#7f4dff] hover:shadow-[0_6px_14px_rgba(147,101,255,0.35)]`}
      >
        Review pipeline
      </button>
      <button
        type="button"
        onClick={() => modal({ title: "Schedule a meeting", subtitle: "Pick a slot — invites go out automatically", body: <MeetingBody /> })}
        className={`${TOP_BTN} bg-[#f2f4f7] text-[#111827] hover:bg-[#e4e7ec]`}
      >
        Add meeting
      </button>
      <button type="button" onClick={() => go("post")} className={`${TOP_BTN} bg-[#111827] text-white hover:bg-[#7c3aed]`}>
        + Post a role
      </button>
      <button
        type="button"
        onClick={() => modal({ title: "Search", body: <CommandPalette />, width: 480 })}
        className="ml-[6px] flex h-[32px] w-[210px] cursor-pointer items-center gap-[7px] rounded-full bg-[#f5f6f8] px-[12px] text-[10.5px] text-[#98a2b3] ring-1 ring-transparent transition hover:bg-white hover:ring-[#c4b5fd]"
      >
        <Search size={13} />
        <span className="flex-1 truncate whitespace-nowrap text-left">Search jobs, candidates, pages…</span>
        <span className="rounded-[5px] border border-[#e4e7ec] bg-white px-[5px] py-px text-[8.5px] font-medium text-[#98a2b3]">⌘K</span>
      </button>
      <button
        type="button"
        aria-label="Notifications"
        onClick={() => toast("You're all caught up")}
        className="relative flex h-[32px] w-[32px] cursor-pointer items-center justify-center rounded-full text-[#475467] transition hover:bg-[#f2f4f7] active:scale-90"
      >
        <Bell size={16} />
        <span className="absolute right-[7px] top-[7px] h-[7px] w-[7px] rounded-full border-[1.5px] border-white bg-[#f04438]" />
      </button>
      <Dropdown
        width={180}
        button={(open) => (
          <span className={`flex items-center gap-[8px] rounded-full py-[3px] pl-[3px] pr-[10px] transition ${open ? "bg-[#f5f3ff]" : "hover:bg-[#f9fafb]"}`}>
            <span className="flex h-[30px] w-[30px] items-center justify-center rounded-full bg-[#0c1222] text-[10.5px] font-semibold text-white">YS</span>
            <span className="text-left leading-tight">
              <span className="block text-[11.5px] font-bold text-[#111827]">Yash S.</span>
              <span className="block text-[9.5px] font-medium text-[#98a2b3]">Admin</span>
            </span>
          </span>
        )}
      >
        {(close) =>
          (
            [
              [UserRound, "My profile"],
              [Settings, "Workspace settings"],
              [CreditCard, "Billing"],
              [LogOut, "Sign out"],
            ] as const
          ).map(([Icon, label]) => (
            <MenuItem
              key={label}
              onClick={() => {
                close();
                toast(label === "Sign out" ? "Nice try — this is a live demo 😉" : `${label} opened`);
              }}
            >
              <Icon size={14} /> {label}
            </MenuItem>
          ))
        }
      </Dropdown>
    </header>
  );
}

function DashboardApp() {
  const [active, setActive] = useState(NAV[0].id);
  const current = NAV.find((n) => n.id === active) ?? NAV[0];
  const View = current.View;

  return (
    <div
      className={`${jakarta.variable} relative flex h-full w-full select-none overflow-hidden bg-white text-left font-[family-name:var(--font-jakarta)] text-[#111827] antialiased`}
    >
      <DemoProvider go={setActive}>
        {/* Sidebar */}
        <aside className="flex w-[206px] shrink-0 flex-col border-r border-[#eef0f4] bg-white px-[14px] pt-[30px]">
          <div className="flex items-center px-[8px] pb-[18px]">
            <Image src="/brand/cus-recruit-logo.png" alt="" width={1200} height={220} className="h-[24px] w-auto" />
          </div>
          <div className="mb-[12px] h-px bg-[#eef0f4]" />
          <nav className="flex flex-col gap-[3px]" aria-label="Demo dashboard">
            {NAV.map((item) => {
              const on = item.id === active;
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActive(item.id)}
                  aria-current={on ? "page" : undefined}
                  className={`group relative flex h-[36px] cursor-pointer items-center whitespace-nowrap gap-[11px] rounded-[10px] px-[12px] text-left text-[13px] font-medium transition-all duration-200 active:scale-[0.97] ${
                    on ? "bg-[#EEEAFD] text-[#7c3aed]" : "text-[#475467] hover:translate-x-[3px] hover:bg-[#f5f3ff] hover:text-[#7c3aed]"
                  }`}
                >
                  {on && <span className="home-pop-in absolute -left-[14px] top-[8px] h-[20px] w-[3px] rounded-r-full bg-[#8b5cf6]" />}
                  <Icon size={17} strokeWidth={1.75} className="transition-transform duration-200 group-hover:scale-110" />
                  {item.label}
                </button>
              );
            })}
          </nav>
          <div className="mt-[12px] h-px bg-[#eef0f4]" />
          <div className="mb-[18px] mt-auto rounded-[14px] bg-[#f9fafb] p-[12px]">
            <div className="text-[11px] font-bold">Growth plan</div>
            <div className="mt-[2px] text-[10px] text-[#667085]">6 of 25 open roles used</div>
            <span className="mt-[8px] block h-[5px] overflow-hidden rounded-full bg-[#eaecf0]">
              <span className="block h-full w-[24%] rounded-full bg-[#8b5cf6]" />
            </span>
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col bg-[#f7f8fc]">
          <TopBar go={setActive} />
          <main key={active} className="home-screen-in min-h-0 flex-1 overflow-hidden px-[22px] pr-[30px] pt-[18px]">
            <View />
          </main>
        </div>
      </DemoProvider>
    </div>
  );
}

/** Hands-holding-tablet image with a live, clickable demo dashboard on the screen. */
export function TabletDashboard() {
  const screenRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0);
  /** Boot sequence: logo splash → splash fades while the dashboard mounts → done. */
  const [boot, setBoot] = useState<"logo" | "out" | "done">("logo");

  useEffect(() => {
    const el = screenRef.current;
    if (!el) return;
    // ResizeObserver fires once on observe(), which sets the initial scale.
    const ro = new ResizeObserver(() => setScale(el.clientWidth / SCREEN_W));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const t1 = setTimeout(() => setBoot("out"), reduce ? 0 : SPLASH_MS);
    const t2 = setTimeout(() => setBoot("done"), reduce ? 0 : SPLASH_MS + SPLASH_FADE_MS);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  return (
    <div className="relative mx-auto w-full max-w-[1240px]" style={{ aspectRatio: "1600 / 1076" }}>
      {/* Screen (under the frame so thumbs and bezel overlap it) */}
      <div
        ref={screenRef}
        className="absolute overflow-hidden rounded-[1.6%] bg-[#f7f8fc]"
        style={SCREEN_BOX}
      >
        {/*
          `zoom` (not transform: scale) so text is laid out and rasterised at its real
          on-screen size — scaled/rotated layers render text blurry. `contain` keeps
          `fixed` overlays (dropdown backdrops etc.) inside the screen.
        */}
        <div
          style={{
            width: SCREEN_W,
            height: SCREEN_H,
            zoom: scale || 1,
            contain: "layout paint",
            visibility: scale ? "visible" : "hidden",
          }}
        >
          {/* Client-only: rendered once the screen has been measured. */}
          {scale > 0 && boot !== "logo" && <DashboardApp />}
        </div>

        {/* Boot splash: logo in the centre of the screen, then fades into the dashboard. */}
        {boot !== "done" && (
          <div
            aria-hidden
            className={`absolute inset-0 flex items-center justify-center bg-white ${boot === "out" ? "home-splash-out" : ""}`}
          >
            <Image src="/brand/cus-recruit-logo.png" alt="" width={1200} height={220} priority className="home-splash-logo h-auto w-[34%]" />
          </div>
        )}
      </div>

      {/* Frame: hands, bezel and the wordmark behind the tablet */}
      <Image
        src="/home/hero-tablet-frame.png"
        alt="CUS Recruit dashboard on a tablet"
        fill
        priority
        sizes="(max-width: 1028px) 100vw, 980px"
        className="pointer-events-none select-none object-contain"
      />
    </div>
  );
}
