"use client";

import { useMemo, useState } from "react";
import { exportCsv, type AnalyticsSnapshot, type DateRangeKey } from "@/lib/analytics";
import type { TeamMember } from "@/lib/types";
import {
  CARD,
  ExportButton,
  MiniBars,
  RangeDropdown,
  SearchInput,
  SectionTitle,
  StatCard,
} from "@/components/dashboard/analytics/kit";

const ROLE_LABEL: Record<string, string> = {
  tenant_admin: "Admin",
  employee: "Hiring Manager",
  platform_admin: "Platform Admin",
};

function findMember(team: TeamMember[], name: string) {
  const key = name.trim().toLowerCase();
  return team.find(
    (m) => m.name.trim().toLowerCase() === key || m.email.trim().toLowerCase() === key,
  );
}

export function EmployeesTab({
  data,
  range,
  onRangeChange,
}: {
  data: AnalyticsSnapshot;
  range: DateRangeKey;
  onRangeChange: (r: DateRangeKey) => void;
}) {
  const [query, setQuery] = useState("");

  const rows = useMemo(
    () =>
      data.activityRows.map((row) => {
        const member = findMember(data.team, row.name);
        return { ...row, role: member ? ROLE_LABEL[member.role] ?? member.role : "" };
      }),
    [data.activityRows, data.team],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? rows.filter((r) => `${r.name} ${r.role}`.toLowerCase().includes(q)) : rows;
  }, [rows, query]);

  const totalEmployees = data.team.length;
  const activeEmployees = data.team.filter((m) => m.status === "active").length;
  const growth =
    totalEmployees - data.teamJoinedInRange > 0
      ? Math.round((data.teamJoinedInRange / (totalEmployees - data.teamJoinedInRange)) * 100)
      : data.teamJoinedInRange > 0
        ? 100
        : 0;

  const top = rows.slice(0, 3);

  const onExport = () =>
    exportCsv(
      "employee-activity.csv",
      ["Name", "Role", "Jobs", "Applications", "Hires", "Sourced", "Total activity"],
      rows.map((r) => [
        r.name,
        r.role,
        String(r.jobs),
        String(r.applications),
        String(r.hired),
        String(r.sourced),
        String(r.total),
      ]),
    );

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Employees"
          value={totalEmployees}
          badge={
            growth > 0 ? (
              <span className="rounded-full bg-[#E7F8EE] px-1.5 py-0.5 text-[10px] font-semibold text-[#16A34A] dark:bg-emerald-500/12 dark:text-emerald-400">
                ↑ +{growth}%
              </span>
            ) : null
          }
          visual={<MiniBars muted={totalEmployees === 0} />}
        />
        <StatCard
          label="Active Employees"
          value={activeEmployees}
          visual={<MiniBars muted={activeEmployees === 0} />}
        />
        <StatCard
          label="Total Hires"
          value={data.kpis.hiredCount}
          visual={<MiniBars muted={data.kpis.hiredCount === 0} />}
        />
        <StatCard
          label="Total Jobs"
          value={data.jobs.length}
          visual={<MiniBars muted={data.jobs.length === 0} />}
        />
      </div>

      <SectionTitle
        title="Employees"
        description="Hiring activity and job ownership by team members."
        actions={
          <>
            <RangeDropdown value={range} onChange={onRangeChange} />
            <ExportButton onClick={onExport} />
          </>
        }
      />

      {top.length === 0 ? (
        <div className={`${CARD} px-6 py-12 text-center text-[12px] text-foreground/50`}>
          No employee activity yet. Assign recruiters on jobs to attribute activity.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-3">
          {top.map((person, i) => (
            <div key={person.name} className={`${CARD} p-4`}>
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate text-[13px] font-bold text-foreground">{person.name}</p>
                  <p className="mt-0.5 text-[11px] text-foreground/45">
                    {person.role || "No role assigned"}
                  </p>
                </div>
                {i === 0 && person.total > 0 ? (
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#E7F8EE] px-2 py-0.5 text-[10px] font-semibold text-[#16A34A] dark:bg-emerald-500/12 dark:text-emerald-400">
                    <span className="h-1.5 w-1.5 rounded-full bg-current" />
                    Most Active
                  </span>
                ) : null}
              </div>
              <dl className="mt-4 grid grid-cols-3 rounded-xl bg-[#F7F7FA] py-3 text-center dark:bg-white/[0.03]">
                {[
                  { label: "Moves", value: person.applications },
                  { label: "Hires", value: person.hired },
                  { label: "Jobs", value: person.jobs },
                ].map((s) => (
                  <div key={s.label}>
                    <dt className="text-[10px] text-foreground/45">{s.label}</dt>
                    <dd className="mt-1 text-[15px] font-bold text-foreground tabular-nums">
                      {s.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </div>
      )}

      <section className={`${CARD} overflow-hidden`}>
        <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-5">
          <div>
            <h3 className="text-[15px] font-bold text-foreground">Team Members</h3>
            <p className="mt-0.5 text-[11px] text-foreground/45">
              {rows.length} {rows.length === 1 ? "person" : "people"} in your team
            </p>
          </div>
          <SearchInput
            value={query}
            onChange={setQuery}
            placeholder="Search employee..."
            className="w-[240px]"
          />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-[12px]">
            <thead>
              <tr className="bg-[#F7F7FA] text-[11px] font-medium text-foreground/55 dark:bg-white/[0.03]">
                <th className="px-6 py-3 font-medium">Name</th>
                <th className="px-4 py-3 font-medium">Role</th>
                <th className="px-4 py-3 font-medium">Jobs</th>
                <th className="px-4 py-3 font-medium">Applications</th>
                <th className="px-4 py-3 font-medium">Hires</th>
                <th className="px-4 py-3 font-medium">Sourced</th>
                <th className="px-6 py-3 font-medium">Total Activity</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-10 text-center text-foreground/45">
                    No team members match “{query}”.
                  </td>
                </tr>
              ) : (
                filtered.map((row) => (
                  <tr key={row.name} className="border-t border-border">
                    <td className="px-6 py-4 font-semibold text-foreground">{row.name}</td>
                    <td className="px-4 py-4">
                      {row.role ? (
                        <span className="rounded-full bg-[#EEEAFD] px-2.5 py-1 text-[10px] font-semibold text-[#9365FF] dark:bg-[#9365FF]/15 dark:text-[#C4B5FD]">
                          {row.role}
                        </span>
                      ) : (
                        <span className="text-foreground/35">—</span>
                      )}
                    </td>
                    <td className="px-4 py-4 font-semibold text-foreground tabular-nums">{row.jobs}</td>
                    <td className="px-4 py-4 font-semibold text-foreground tabular-nums">
                      {row.applications || <span className="font-normal text-foreground/35">—</span>}
                    </td>
                    <td className="px-4 py-4 font-semibold text-foreground tabular-nums">
                      {row.hired || <span className="font-normal text-foreground/35">—</span>}
                    </td>
                    <td className="px-4 py-4 font-semibold text-foreground tabular-nums">
                      {row.sourced || <span className="font-normal text-foreground/35">—</span>}
                    </td>
                    <td className="px-6 py-4">
                      {row.total > 0 ? (
                        <span className="inline-grid h-6 min-w-6 place-content-center rounded-full bg-[#EEEAFD] px-1.5 text-[11px] font-bold text-[#9365FF] dark:bg-[#9365FF]/15 dark:text-[#C4B5FD]">
                          {row.total}
                        </span>
                      ) : (
                        <span className="font-semibold text-foreground">0</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
