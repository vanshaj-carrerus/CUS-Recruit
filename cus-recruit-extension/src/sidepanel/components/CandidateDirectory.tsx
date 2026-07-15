import { Loader2, Plus, Search, Users } from "lucide-react";
import type { Candidate, Workspace } from "@/lib/types";
import { CandidateCard } from "./CandidateCard";

type Props = {
  workspaces: Workspace[];
  workspaceId: string;
  onWorkspaceChange: (id: string) => void;
  search: string;
  onSearchChange: (value: string) => void;
  onAdd: () => void;
  candidates: Candidate[];
  loading: boolean;
  loadError: string | null;
  onSelect: (id: string) => void;
};

export function CandidateDirectory({
  workspaces,
  workspaceId,
  onWorkspaceChange,
  search,
  onSearchChange,
  onAdd,
  candidates,
  loading,
  loadError,
  onSelect,
}: Props) {
  return (
    <div className="fade-in flex min-h-0 flex-1 flex-col">
      <header className="shrink-0 space-y-3 px-4 pt-4 pb-3">
        <div className="flex items-end justify-between gap-3">
          <div className="min-w-0">
            <p className="mb-0.5 text-[10px] font-semibold tracking-[0.12em] text-muted uppercase">
              CUS Recruit
            </p>
            <div className="flex items-baseline gap-2">
              <h1 className="truncate text-[17px] font-semibold tracking-tight text-fg">
                Candidates
              </h1>
              {!loading ? (
                <span className="text-[11px] tabular-nums text-muted">
                  {candidates.length}
                </span>
              ) : null}
            </div>
          </div>
          <button
            type="button"
            onClick={onAdd}
            className="btn-primary size-9 shrink-0"
            title="Add candidate"
            aria-label="Add candidate"
          >
            <Plus className="size-4" strokeWidth={2.4} />
          </button>
        </div>

        <label className="sr-only" htmlFor="workspace">
          Filter by job
        </label>
        <select
          id="workspace"
          value={workspaceId}
          onChange={(e) => onWorkspaceChange(e.target.value)}
          className="field-input"
        >
          {workspaces.map((ws) => (
            <option key={ws.id} value={ws.id}>
              {ws.name}
            </option>
          ))}
        </select>

        <div className="search-field">
          <Search className="search-field__icon" strokeWidth={2} />
          <input
            type="search"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Find candidate"
            className="field-input field-input-search"
            autoComplete="off"
            spellCheck={false}
          />
        </div>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto px-2 pb-4">
        {loadError ? (
          <p className="alert-danger mx-2 mb-3">{loadError}</p>
        ) : null}

        {loading && candidates.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2.5 py-20 text-muted">
            <Loader2 className="size-5 animate-spin opacity-70" />
            <p className="text-[12px]">Loading candidates…</p>
          </div>
        ) : null}

        {!loading && candidates.length === 0 ? (
          <div className="mx-2 flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-border bg-surface-raised/60 px-5 py-16 text-center">
            <div className="mb-1 flex size-10 items-center justify-center rounded-full bg-secondary">
              <Users className="size-4 text-muted" />
            </div>
            <p className="text-[13px] font-medium text-fg">No candidates yet</p>
            <p className="max-w-[14rem] text-[12px] leading-relaxed text-muted">
              Add someone here or create them from the portal dashboard.
            </p>
            <button
              type="button"
              onClick={onAdd}
              className="btn-primary mt-2 px-4 py-2 text-[12px]"
            >
              Add candidate
            </button>
          </div>
        ) : (
          <ul className="flex flex-col gap-0.5 px-1">
            {candidates.map((c) => (
              <li key={c.id}>
                <CandidateCard candidate={c} onClick={() => onSelect(c.id)} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
