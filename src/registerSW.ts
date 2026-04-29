/// <reference types="vite/client" />
// Register the service worker, but only in production. Vite's dev
// server hot-reloads in ways that conflict with SW caching, and we
// don't want stale shells while iterating on UI.

export function registerSW() {
  if (!("serviceWorker" in navigator)) return;
  if (import.meta.env.DEV) return;
  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register("./sw.js", { scope: "./" })
      .catch((err) => {
        // Non-fatal — the app works fine without offline support.
        console.warn("Service worker registration failed", err);
      });
  });
}
