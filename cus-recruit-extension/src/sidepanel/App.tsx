import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { mapApiCandidate } from "@/data/mockCandidates";
import {
  CANDIDATES_SYNC_KEY,
  SESSION_STORAGE_KEY,
} from "@/lib/constants";
import type { Candidate, ExtensionSession, JobOption } from "@/lib/types";
import { candidateToPatchBody } from "@/lib/types";
import { CandidateDirectory } from "./components/CandidateDirectory";
import { CandidateProfile } from "./components/CandidateProfile";
import { AuthBanner } from "./components/AuthBanner";
import {
  AddCandidateModal,
  type AddCandidateForm,
} from "./components/AddCandidateModal";

type View = { name: "list" } | { name: "profile"; candidateId: string };

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result ?? "");
      const base64 = result.includes(",") ? result.split(",")[1] : result;
      resolve(base64);
    };
    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.readAsDataURL(file);
  });
}

export default function App() {
  const [session, setSession] = useState<ExtensionSession | null>(null);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [jobs, setJobs] = useState<JobOption[]>([]);
  const [jobFilter, setJobFilter] = useState<string>("all");
  const [view, setView] = useState<View>({ name: "list" });
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved">(
    "idle",
  );
  const [addOpen, setAddOpen] = useState(false);
  const [adding, setAdding] = useState(false);
  const [addError, setAddError] = useState<string | null>(null);
  const skipWebRefreshUntil = useRef(0);
  const saveTimers = useRef<Map<string, number>>(new Map());

  const refreshSession = useCallback(() => {
    chrome.runtime.sendMessage({ type: "GET_SESSION" }, (res) => {
      const current = res?.session as ExtensionSession | null;
      setSession(current ?? null);
      if (current?.apiBase) {
        chrome.runtime.sendMessage({
          type: "AUTH_SYNC",
          apiBase: current.apiBase,
        });
      }
    });
  }, []);

  const loadCandidates = useCallback(
    (opts: { silent?: boolean } = {}) => {
      if (!session?.authenticated) {
        setCandidates([]);
        setJobs([]);
        setLoadError(null);
        setLoading(false);
        return;
      }

      if (!opts.silent) setLoading(true);
      setLoadError(null);

      chrome.runtime.sendMessage({ type: "FETCH_CANDIDATES" }, (res) => {
        if (!opts.silent) setLoading(false);
        if (!res?.ok) {
          setLoadError(res?.error ?? "Failed to load candidates");
          return;
        }

        const jobsRaw = (res.data?.jobs ?? []) as Array<{
          id: string;
          title: string;
          team?: string;
        }>;
        setJobs(
          jobsRaw.map((j) => ({
            id: j.id,
            title: j.title,
            team: j.team,
          })),
        );

        const pipelines = (res.data?.pipelines ?? []) as Array<{
          id: string;
          title: string;
          team?: string;
          candidates: Record<string, Array<Record<string, unknown>>>;
        }>;

        const flat: Candidate[] = [];
        let i = 0;
        for (const pipeline of pipelines) {
          for (const list of Object.values(pipeline.candidates ?? {})) {
            for (const raw of list) {
              const mapped = mapApiCandidate(raw, pipeline.title, i++);
              if (!mapped.department) {
                mapped.department = pipeline.team || "General";
              }
              flat.push(mapped);
            }
          }
        }

        setCandidates(flat);
      });
    },
    [session?.authenticated],
  );

  useEffect(() => {
    refreshSession();
    const onStorage = (
      changes: Record<string, chrome.storage.StorageChange>,
      area: string,
    ) => {
      if (area !== "local") return;

      if (changes[SESSION_STORAGE_KEY]) {
        setSession(
          (changes[SESSION_STORAGE_KEY].newValue as ExtensionSession) ?? null,
        );
      }

      if (changes[CANDIDATES_SYNC_KEY]) {
        const next = changes[CANDIDATES_SYNC_KEY].newValue as
          | { at: number; source: string }
          | undefined;
        if (!next) return;
        // Always refresh when the website changed data
        if (next.source === "web") {
          loadCandidates({ silent: true });
          return;
        }
        // Ignore our own write echoes while a local save is in-flight
        if (Date.now() < skipWebRefreshUntil.current) return;
      }
    };
    chrome.storage.onChanged.addListener(onStorage);
    return () => chrome.storage.onChanged.removeListener(onStorage);
  }, [refreshSession, loadCandidates]);

  useEffect(() => {
    loadCandidates();
  }, [loadCandidates]);

  useEffect(() => {
    if (!session?.authenticated) return;
    const id = window.setInterval(() => {
      loadCandidates({ silent: true });
    }, 4000);
    return () => window.clearInterval(id);
  }, [session?.authenticated, loadCandidates]);

  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState === "visible") {
        loadCandidates({ silent: true });
      }
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [loadCandidates]);

  const workspaces = useMemo(() => {
    const items = [{ id: "all", name: "All jobs" }];
    for (const job of jobs) {
      items.push({ id: job.id, name: job.title });
    }
    return items;
  }, [jobs]);

  const filtered = useMemo(() => {
    let list = candidates;
    if (jobFilter !== "all") {
      list = list.filter((c) => c.jobId === jobFilter);
    }
    const q = search.trim().toLowerCase();
    if (!q) return list;
    return list.filter((c) => {
      const hay =
        `${c.firstName} ${c.lastName} ${c.department} ${c.role} ${c.email} ${c.tags.join(" ")}`.toLowerCase();
      return hay.includes(q);
    });
  }, [candidates, search, jobFilter]);

  const selected = useMemo(
    () =>
      view.name === "profile"
        ? (candidates.find((c) => c.id === view.candidateId) ?? null)
        : null,
    [candidates, view],
  );

  function persistCandidate(next: Candidate) {
    if (!session?.authenticated) return;

    const existing = saveTimers.current.get(next.id);
    if (existing) window.clearTimeout(existing);

    setSaveState("saving");
    setSaveError(null);

    const timer = window.setTimeout(() => {
      skipWebRefreshUntil.current = Date.now() + 1500;
      chrome.runtime.sendMessage(
        {
          type: "UPDATE_CANDIDATE",
          payload: { id: next.id, body: candidateToPatchBody(next) },
        },
        (res) => {
          if (chrome.runtime.lastError) {
            setSaveState("idle");
            setSaveError(chrome.runtime.lastError.message);
            return;
          }
          if (!res?.ok) {
            setSaveState("idle");
            setSaveError(res?.error ?? "Failed to save candidate");
            return;
          }
          setSaveError(null);
          setSaveState("saved");
          window.setTimeout(() => setSaveState("idle"), 1800);

          const updated = res.data?.candidate as
            | Record<string, unknown>
            | undefined;
          if (updated) {
            const jobTitle =
              jobs.find((j) => j.id === String(updated.jobId))?.title ??
              next.role;
            const mapped = mapApiCandidate(updated, jobTitle, 0);
            mapped.avatarColor = next.avatarColor;
            setCandidates((prev) =>
              prev.map((c) => (c.id === mapped.id ? mapped : c)),
            );
          }
        },
      );
    }, 350);

    saveTimers.current.set(next.id, timer);
  }

  function updateCandidate(next: Candidate) {
    setCandidates((prev) => prev.map((c) => (c.id === next.id ? next : c)));
    persistCandidate(next);
  }

  function handleAddSubmit(form: AddCandidateForm) {
    if (!session?.authenticated) {
      setAddError("Sign in on the portal first.");
      return;
    }
    setAdding(true);
    setAddError(null);
    skipWebRefreshUntil.current = Date.now() + 2500;

    const job = jobs.find((j) => j.id === form.jobId);

    chrome.runtime.sendMessage(
      {
        type: "CREATE_CANDIDATE",
        payload: {
          jobId: form.jobId,
          firstName: form.firstName.trim(),
          lastName: form.lastName.trim(),
          name: `${form.firstName} ${form.lastName}`.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
          phoneCountryCode: form.phoneCountryCode,
          status: form.status,
          notes: form.notes.trim(),
          department: job?.team || "General",
          role: job?.title || "",
        },
      },
      (res) => {
        setAdding(false);
        if (!res?.ok) {
          setAddError(res?.error ?? "Failed to add candidate");
          return;
        }

        const created = res.data?.candidate as
          | Record<string, unknown>
          | undefined;
        if (created) {
          const mapped = mapApiCandidate(
            created,
            job?.title ?? "Candidate",
            candidates.length,
          );
          setCandidates((prev) => [mapped, ...prev]);
          setAddOpen(false);
          setView({ name: "profile", candidateId: mapped.id });
        } else {
          setAddOpen(false);
          loadCandidates();
        }
      },
    );
  }

  async function handleUploadResume(file: File) {
    if (!selected) throw new Error("No candidate selected");
    const base64 = await fileToBase64(file);
    skipWebRefreshUntil.current = Date.now() + 2500;

    return new Promise<void>((resolve, reject) => {
      chrome.runtime.sendMessage(
        {
          type: "UPLOAD_RESUME",
          payload: {
            id: selected.id,
            fileName: file.name,
            mimeType: file.type,
            base64,
          },
        },
        (res) => {
          if (!res?.ok) {
            reject(new Error(res?.error ?? "Upload failed"));
            return;
          }
          const updated = res.data?.candidate as
            | Record<string, unknown>
            | undefined;
          if (updated) {
            const jobTitle =
              jobs.find((j) => j.id === String(updated.jobId))?.title ??
              selected.role;
            const mapped = mapApiCandidate(updated, jobTitle, 0);
            mapped.avatarColor = selected.avatarColor;
            setCandidates((prev) =>
              prev.map((c) => (c.id === mapped.id ? mapped : c)),
            );
          }
          resolve();
        },
      );
    });
  }

  return (
    <div className="relative flex h-full flex-col bg-surface">
      <AuthBanner session={session} onRefresh={refreshSession} />

      {saveError ? (
        <p className="alert-danger mx-3 mt-2">{saveError}</p>
      ) : null}

      {saveState !== "idle" && !saveError ? (
        <p
          className="mx-3 mt-2 rounded-full bg-surface-raised px-3 py-1 text-center text-[11px] text-muted"
          style={{ animation: "slideDown 0.2s ease" }}
        >
          {saveState === "saving" ? "Saving…" : "Saved · syncing dashboards"}
        </p>
      ) : null}

      {view.name === "list" || !selected ? (
        <CandidateDirectory
          workspaces={workspaces}
          workspaceId={jobFilter}
          onWorkspaceChange={setJobFilter}
          search={search}
          onSearchChange={setSearch}
          onAdd={() => {
            if (!session?.authenticated) {
              setLoadError("Sign in on the portal first to add candidates.");
              return;
            }
            if (jobs.length === 0) {
              setLoadError("Create a job on the portal before adding candidates.");
              return;
            }
            setAddError(null);
            setAddOpen(true);
          }}
          candidates={filtered}
          loading={loading}
          loadError={loadError}
          onSelect={(id) => setView({ name: "profile", candidateId: id })}
        />
      ) : (
        <CandidateProfile
          candidate={selected}
          jobs={jobs}
          apiBase={session?.apiBase ?? null}
          authorName={session?.user?.name ?? "You"}
          onBack={() => setView({ name: "list" })}
          onChange={updateCandidate}
          onUploadResume={handleUploadResume}
        />
      )}

      {addOpen ? (
        <AddCandidateModal
          jobs={jobs}
          busy={adding}
          error={addError}
          onClose={() => setAddOpen(false)}
          onSubmit={handleAddSubmit}
        />
      ) : null}
    </div>
  );
}
