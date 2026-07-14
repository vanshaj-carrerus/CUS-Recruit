export const PORTAL_ORIGINS = [
  "https://cus-recruit.vercel.app",
  "http://localhost:3000",
] as const;

export const AUTH_COOKIE_NAME = "cus_session";
export const SESSION_STORAGE_KEY = "session";
export const WORKSPACE_STORAGE_KEY = "activeWorkspaceId";
export const CANDIDATES_SYNC_KEY = "candidatesSyncAt";
export const CANDIDATES_CHANGED_EVENT = "cus-recruit:candidates-changed";

export const API_PATHS = {
  me: "/api/auth/me",
  candidates: "/api/candidates",
} as const;

export function candidateResumePath(id: string) {
  return `${API_PATHS.candidates}/${id}/resume`;
}

export type PortalOrigin = (typeof PORTAL_ORIGINS)[number];
