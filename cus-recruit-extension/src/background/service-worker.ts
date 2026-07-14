import {
  AUTH_COOKIE_NAME,
  API_PATHS,
  CANDIDATES_SYNC_KEY,
  PORTAL_ORIGINS,
  SESSION_STORAGE_KEY,
  candidateResumePath,
} from "../lib/constants";
import type { ExtensionSession, SessionTenant, SessionUser } from "../lib/types";

chrome.sidePanel
  .setPanelBehavior({ openPanelOnActionClick: true })
  .catch((err) => console.warn("[CUS Recruit] sidePanel behavior:", err));

chrome.runtime.onInstalled.addListener(() => {
  chrome.action.setBadgeText({ text: "!" });
  chrome.action.setBadgeBackgroundColor({ color: "#6366f1" });
  chrome.action.setTitle({
    title: "CUS Recruit — Log in on the portal to sync",
  });
});

chrome.cookies.onChanged.addListener(async (changeInfo) => {
  if (changeInfo.cookie.name !== AUTH_COOKIE_NAME) return;
  if (!isPortalHost(changeInfo.cookie.domain)) return;

  if (changeInfo.removed) {
    await clearSession();
    return;
  }

  const apiBase = originFromCookie(changeInfo.cookie);
  if (apiBase) await syncSessionFromApi(apiBase);
});

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message.type === "AUTH_SYNC") {
    syncSessionFromApi(message.apiBase as string)
      .then((session) => sendResponse({ ok: true, session }))
      .catch((error: Error) =>
        sendResponse({ ok: false, error: error.message }),
      );
    return true;
  }

  if (message.type === "AUTH_CLEAR") {
    clearSession()
      .then(() => sendResponse({ ok: true }))
      .catch((error: Error) =>
        sendResponse({ ok: false, error: error.message }),
      );
    return true;
  }

  if (message.type === "GET_SESSION") {
    getSession()
      .then((session) => sendResponse({ session }))
      .catch(() => sendResponse({ session: null }));
    return true;
  }

  if (message.type === "FETCH_CANDIDATES") {
    fetchCandidates(message.payload ?? {})
      .then((data) => sendResponse({ ok: true, data }))
      .catch((error: Error) =>
        sendResponse({ ok: false, error: error.message }),
      );
    return true;
  }

  if (message.type === "CREATE_CANDIDATE") {
    createCandidate(message.payload)
      .then(async (data) => {
        await notifyPortalCandidatesChanged("extension");
        sendResponse({ ok: true, data });
      })
      .catch((error: Error) =>
        sendResponse({ ok: false, error: error.message }),
      );
    return true;
  }

  if (message.type === "UPDATE_CANDIDATE") {
    updateCandidate(message.payload.id, message.payload.body)
      .then(async (data) => {
        await notifyPortalCandidatesChanged("extension");
        sendResponse({ ok: true, data });
      })
      .catch((error: Error) =>
        sendResponse({ ok: false, error: error.message }),
      );
    return true;
  }

  if (message.type === "UPLOAD_RESUME") {
    uploadResume(message.payload)
      .then(async (data) => {
        await notifyPortalCandidatesChanged("extension");
        sendResponse({ ok: true, data });
      })
      .catch((error: Error) =>
        sendResponse({ ok: false, error: error.message }),
      );
    return true;
  }

  if (message.type === "CANDIDATES_CHANGED_FROM_WEB") {
    notifyPortalCandidatesChanged("web")
      .then(() => sendResponse({ ok: true }))
      .catch(() => sendResponse({ ok: false }));
    return true;
  }
});

chrome.alarms.create("session-refresh", { periodInMinutes: 10 });

chrome.alarms.onAlarm.addListener(async (alarm) => {
  if (alarm.name !== "session-refresh") return;
  const session = await getSession();
  if (!session?.apiBase) return;
  await syncSessionFromApi(session.apiBase);
});

void bootstrapSession();

async function bootstrapSession() {
  for (const origin of PORTAL_ORIGINS) {
    const cookie = await chrome.cookies.get({
      url: origin,
      name: AUTH_COOKIE_NAME,
    });
    if (cookie) {
      await syncSessionFromApi(origin);
      return;
    }
  }
  await clearSession();
}

async function syncSessionFromApi(apiBase: string): Promise<ExtensionSession> {
  const response = await fetch(`${apiBase}${API_PATHS.me}`, {
    credentials: "include",
    headers: { Accept: "application/json" },
  });

  if (!response.ok) {
    await clearSession();
    throw new Error(`Session check failed (${response.status})`);
  }

  const body = (await response.json()) as {
    user: SessionUser | null;
    tenant: SessionTenant | null;
    deactivated?: boolean;
  };

  if (!body.user || body.deactivated) {
    await clearSession();
    return emptySession(apiBase);
  }

  const session: ExtensionSession = {
    authenticated: true,
    apiBase,
    user: body.user,
    tenant: body.tenant,
    syncedAt: Date.now(),
  };

  await chrome.storage.local.set({ [SESSION_STORAGE_KEY]: session });
  await chrome.action.setBadgeText({ text: "" });
  await chrome.action.setTitle({
    title: `CUS Recruit — ${body.user.name}`,
  });

  return session;
}

async function requireApiBase() {
  const session = await getSession();
  if (!session?.authenticated || !session.apiBase) {
    throw new Error("Not signed in. Log in on the CUS Recruit portal.");
  }
  return session.apiBase;
}

async function fetchCandidates(options: { jobId?: string } = {}) {
  const apiBase = await requireApiBase();
  const url = new URL(API_PATHS.candidates, apiBase);
  if (options.jobId) url.searchParams.set("jobId", options.jobId);

  const response = await fetch(url.toString(), {
    credentials: "include",
    headers: { Accept: "application/json" },
  });

  return parseJsonResponse(response);
}

async function createCandidate(payload: Record<string, unknown>) {
  const apiBase = await requireApiBase();
  const response = await fetch(`${apiBase}${API_PATHS.candidates}`, {
    method: "POST",
    credentials: "include",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  return parseJsonResponse(response);
}

async function updateCandidate(id: string, body: Record<string, unknown>) {
  const apiBase = await requireApiBase();
  const response = await fetch(`${apiBase}${API_PATHS.candidates}/${id}`, {
    method: "PATCH",
    credentials: "include",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  return parseJsonResponse(response);
}

async function uploadResume(payload: {
  id: string;
  fileName: string;
  mimeType: string;
  base64: string;
}) {
  const apiBase = await requireApiBase();
  const binary = Uint8Array.from(atob(payload.base64), (c) => c.charCodeAt(0));
  const file = new File([binary], payload.fileName, {
    type: payload.mimeType || "application/octet-stream",
  });
  const form = new FormData();
  form.append("resume", file);

  const response = await fetch(`${apiBase}${candidateResumePath(payload.id)}`, {
    method: "POST",
    credentials: "include",
    body: form,
  });

  return parseJsonResponse(response);
}

async function parseJsonResponse(response: Response) {
  if (response.status === 401) {
    await clearSession();
    throw new Error("Session expired. Log in again on the portal.");
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(
      (data as { message?: string }).message ||
        `Request failed (${response.status})`,
    );
  }
  return data;
}

async function notifyPortalCandidatesChanged(source: "extension" | "web") {
  await chrome.storage.local.set({
    [CANDIDATES_SYNC_KEY]: { at: Date.now(), source },
  });

  if (source !== "extension") return;

  const portalHosts = new Set(
    PORTAL_ORIGINS.map((origin) => new URL(origin).host),
  );
  const tabs = await chrome.tabs.query({});

  for (const tab of tabs) {
    if (!tab.id || !tab.url) continue;

    let host = "";
    try {
      host = new URL(tab.url).host;
    } catch {
      continue;
    }
    if (!portalHosts.has(host)) continue;

    chrome.tabs
      .sendMessage(tab.id, {
        type: "NOTIFY_PAGE_CANDIDATES_CHANGED",
        source,
      })
      .catch(() => undefined);

    chrome.scripting
      .executeScript({
        target: { tabId: tab.id },
        world: "MAIN",
        func: () => {
          const EVENT = "cus-recruit:candidates-changed";
          const CHANNEL = "cus-recruit-sync";
          window.dispatchEvent(
            new CustomEvent(EVENT, { detail: { source: "extension" } }),
          );
          try {
            const ch = new BroadcastChannel(CHANNEL);
            ch.postMessage({
              type: "candidates-changed",
              source: "extension",
              at: Date.now(),
            });
            ch.close();
          } catch {
            // ignore
          }
          window.postMessage(
            { type: "CUS_RECRUIT_EXT_SYNC", source: "extension" },
            "*",
          );
        },
      })
      .catch(() => undefined);
  }
}

async function getSession(): Promise<ExtensionSession | null> {
  const data = await chrome.storage.local.get(SESSION_STORAGE_KEY);
  return (data[SESSION_STORAGE_KEY] as ExtensionSession | undefined) ?? null;
}

async function clearSession() {
  await chrome.storage.local.remove(SESSION_STORAGE_KEY);
  await chrome.action.setBadgeText({ text: "!" });
  await chrome.action.setBadgeBackgroundColor({ color: "#6366f1" });
  await chrome.action.setTitle({
    title: "CUS Recruit — Log in on the portal to sync",
  });
}

function emptySession(apiBase: string): ExtensionSession {
  return {
    authenticated: false,
    apiBase,
    user: null,
    tenant: null,
    syncedAt: Date.now(),
  };
}

function isPortalHost(domain: string) {
  const host = domain.replace(/^\./, "");
  return PORTAL_ORIGINS.some((origin) => {
    try {
      return (
        new URL(origin).hostname === host ||
        host.endsWith(`.${new URL(origin).hostname}`)
      );
    } catch {
      return false;
    }
  });
}

function originFromCookie(cookie: chrome.cookies.Cookie): string | null {
  const secure = cookie.secure;
  const host = cookie.domain.replace(/^\./, "");
  for (const origin of PORTAL_ORIGINS) {
    const url = new URL(origin);
    if (url.hostname === host || host.endsWith(url.hostname)) {
      if (secure && url.protocol !== "https:") continue;
      return origin;
    }
  }
  return secure ? `https://${host}` : `http://${host}`;
}
