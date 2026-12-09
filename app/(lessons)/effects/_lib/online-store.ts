/**
 * The browser's online status as an external store, read with
 * useSyncExternalStore in /effects#external-stores.
 *
 * - `subscribe` and the snapshot functions live at module level, so their
 *   identity never changes. React re-subscribes whenever it receives a
 *   different `subscribe` function.
 * - Nothing touches `window` or `navigator` at import time. Client
 *   Components are prerendered on the server too, where neither exists.
 */
export const onlineStore = {
  subscribe(onChange: () => void): () => void {
    window.addEventListener("online", onChange);
    window.addEventListener("offline", onChange);
    return () => {
      window.removeEventListener("online", onChange);
      window.removeEventListener("offline", onChange);
    };
  },

  /** A boolean is a primitive, so equal values are always the "same" snapshot. */
  getSnapshot(): boolean {
    return navigator.onLine;
  },

  /** Used for the prerendered HTML and during hydration. The server can't know, so it assumes online. */
  getServerSnapshot(): boolean {
    return true;
  },
};
