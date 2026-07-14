/**
 * Runs in the PAGE (MAIN) world so it can reliably wrap fetch
 * and talk to React via window events + BroadcastChannel.
 */
(() => {
  const EVENT = "cus-recruit:candidates-changed";
  const CHANNEL = "cus-recruit-sync";
  const MSG_FROM_EXT = "CUS_RECRUIT_EXT_SYNC";
  const MSG_FROM_WEB = "CUS_RECRUIT_WEB_MUTATED";

  function broadcast(source: string) {
    window.dispatchEvent(
      new CustomEvent(EVENT, { detail: { source } }),
    );
    try {
      const ch = new BroadcastChannel(CHANNEL);
      ch.postMessage({ type: "candidates-changed", source, at: Date.now() });
      ch.close();
    } catch {
      // ignore
    }
  }

  window.addEventListener("message", (event) => {
    if (event.source !== window) return;
    const data = event.data as { type?: string; source?: string } | null;
    if (!data || data.type !== MSG_FROM_EXT) return;
    broadcast(data.source || "extension");
  });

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
      const method = (
        args[1]?.method ??
        (input instanceof Request ? input.method : "GET")
      ).toUpperCase();

      if (
        response.ok &&
        url.includes("/api/candidates") &&
        (method === "POST" ||
          method === "PATCH" ||
          method === "PUT" ||
          method === "DELETE")
      ) {
        // Notify isolated content script → extension side panel
        window.postMessage(
          { type: MSG_FROM_WEB, source: "web", at: Date.now() },
          "*",
        );
        // Also refresh any other open portal tabs
        broadcast("web");
      }
    } catch {
      // ignore
    }
    return response;
  };
})();
