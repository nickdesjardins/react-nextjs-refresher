/**
 * CSS media queries as external stores, read with useSyncExternalStore in
 * /effects#external-stores.
 *
 * One factory, one store per query. `window.matchMedia` is only called
 * inside the functions, never at import time, because this module is also
 * evaluated on the server while Client Components prerender.
 */
export type MediaQueryStore = {
  query: string;
  subscribe: (onChange: () => void) => () => void;
  getSnapshot: () => boolean;
  getServerSnapshot: () => boolean;
};

/**
 * @param serverValue What the prerendered HTML assumes before the browser
 *   can answer. It must be a constant: the server and the hydrating client
 *   have to agree on it.
 */
export function createMediaQueryStore(query: string, serverValue = false): MediaQueryStore {
  return {
    query,
    subscribe(onChange) {
      const list = window.matchMedia(query);
      list.addEventListener("change", onChange);
      return () => list.removeEventListener("change", onChange);
    },
    getSnapshot: () => window.matchMedia(query).matches,
    getServerSnapshot: () => serverValue,
  };
}

export const prefersDarkStore = createMediaQueryStore("(prefers-color-scheme: dark)");
export const prefersReducedMotionStore = createMediaQueryStore("(prefers-reduced-motion: reduce)");
