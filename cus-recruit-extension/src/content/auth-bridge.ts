/**
 * Isolated-world content script:
 * bridges chrome.runtime <-> page MAIN world for auth + candidate sync.
 */

import { CANDIDATES_CHANGED_EVENT } from "../lib/constants";

const DASHBOARD_PATH = /^\/dashboard(\/|$)/;
const LOGIN_PATH = /^\/(login|admin\/login)(\/|$)/;
const MSG_FROM_EXT = "CUS_RECRUIT_EXT_SYNC";
const MSG_FROM_WEB = "CUS_RECRUIT_WEB_MUTATED";

function reportAuth() {
  const apiBase = location.origin;
  const onDashboard = DASHBOARD_PATH.test(location.pathname);
  const onLogin = LOGIN_PATH.test(location.pathname);

  if (onDashboard) {
    chrome.runtime.sendMessage({ type: "AUTH_SYNC", apiBase });
    return;
  }

  if (onLogin) {
    void checkMeThenReport(apiBase);
    return;
  }

  void checkMeThenReport(apiBase);
}

async function checkMeThenReport(apiBase: string) {
  try {
    const res = await fetch(`${apiBase}/api/auth/me`, {
      credentials: "include",
      headers: { Accept: "application/json" },
    });
    if (!res.ok) {
      chrome.runtime.sendMessage({ type: "AUTH_CLEAR" });
      return;
    }
    const body = (await res.json()) as { user: unknown | null };
    if (body.user) {
      chrome.runtime.sendMessage({ type: "AUTH_SYNC", apiBase });
    } else {
      chrome.runtime.sendMessage({ type: "AUTH_CLEAR" });
    }
  } catch {
    // Portal offline — leave existing extension session untouched.
  }
}

function notifyExtensionCandidatesChanged() {
  chrome.runtime.sendMessage({ type: "CANDIDATES_CHANGED_FROM_WEB" });
}

function notifyPageFromExtension(source: string) {
  window.postMessage({ type: MSG_FROM_EXT, source }, "*");
  window.dispatchEvent(
    new CustomEvent(CANDIDATES_CHANGED_EVENT, {
      detail: { source },
    }),
  );
}

reportAuth();

let lastPath = location.pathname;
const observer = new MutationObserver(() => {
  if (location.pathname !== lastPath) {
    lastPath = location.pathname;
    reportAuth();
  }
});

if (document.body) {
  observer.observe(document.body, { childList: true, subtree: true });
} else {
  document.addEventListener("DOMContentLoaded", () => {
    observer.observe(document.body, { childList: true, subtree: true });
  });
}

window.addEventListener("popstate", reportAuth);
window.addEventListener("hashchange", reportAuth);

chrome.runtime.onMessage.addListener((message) => {
  if (message.type === "NOTIFY_PAGE_CANDIDATES_CHANGED") {
    notifyPageFromExtension(message.source ?? "extension");
  }
});

// MAIN world page-hook tells us when the website mutated candidates
window.addEventListener("message", (event) => {
  if (event.source !== window) return;
  const data = event.data as { type?: string } | null;
  if (!data || data.type !== MSG_FROM_WEB) return;
  notifyExtensionCandidatesChanged();
});

// Also catch auth fetch in isolated world (page may or may not share)
const originalFetch = window.fetch.bind(window);
window.fetch = async (...args: Parameters<typeof fetch>) => {
  const response = await originalFetch(...args);
  try {
    const input = args[0];
    const url =
      typeof input === "string"
        ? input
        : input instanceof Request
          ? input.url
          : String(input);

    if (
      response.ok &&
      (url.includes("/api/auth/login") ||
        url.includes("/api/admin/login") ||
        url.includes("/api/auth/verify-code") ||
        url.includes("/api/auth/logout"))
    ) {
      if (url.includes("/logout")) {
        chrome.runtime.sendMessage({ type: "AUTH_CLEAR" });
      } else {
        chrome.runtime.sendMessage({
          type: "AUTH_SYNC",
          apiBase: location.origin,
        });
      }
    }
  } catch {
    // ignore
  }
  return response;
};
