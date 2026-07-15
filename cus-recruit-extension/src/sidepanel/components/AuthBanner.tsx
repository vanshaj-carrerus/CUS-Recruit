import type { ExtensionSession } from "@/lib/types";
import { PORTAL_ORIGINS } from "@/lib/constants";
import { RefreshCw } from "lucide-react";

type Props = {
  session: ExtensionSession | null;
  onRefresh: () => void;
};

export function AuthBanner({ session, onRefresh }: Props) {
  const loginBase =
    session?.apiBase ??
    PORTAL_ORIGINS.find((o) => o.includes("localhost")) ??
    PORTAL_ORIGINS[0];

  if (session?.authenticated) {
    return (
      <div className="flex items-center justify-between gap-3 border-b border-border/70 px-4 py-2.5">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary text-[10px] font-semibold text-primary-fg">
            {(session.user?.name ?? "?").slice(0, 1).toUpperCase()}
          </span>
          <div className="min-w-0">
            <p className="truncate text-[12px] font-medium text-fg">
              {session.user?.name}
            </p>
            {session.tenant ? (
              <p className="truncate text-[10px] text-muted">
                {session.tenant.name}
              </p>
            ) : null}
          </div>
        </div>
        <button
          type="button"
          onClick={onRefresh}
          className="rounded-lg p-1.5 text-muted transition hover:bg-surface-hover hover:text-fg"
          title="Refresh session"
        >
          <RefreshCw className="size-3.5" />
        </button>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3 border-b border-border px-4 py-3">
      <div className="min-w-0 flex-1">
        <p className="text-[12px] font-medium text-fg">Not signed in</p>
        <p className="text-[11px] text-muted">Sync with your portal account</p>
      </div>
      <a
        href={`${loginBase}/login`}
        target="_blank"
        rel="noreferrer"
        className="btn-primary shrink-0 px-3.5 py-1.5 text-[11px]"
      >
        Sign in
      </a>
    </div>
  );
}
