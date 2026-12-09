/**
 * The window's size as an external store, read with useSyncExternalStore in
 * /effects#external-stores.
 *
 * This store returns an object, so it shows the rule that matters most:
 * getSnapshot must return the SAME object until something changes. React
 * compares snapshots with Object.is. A fresh `{ width, height }` on every
 * call would look like a change every time, and React would re-render in a
 * loop: it warns "The result of getSnapshot should be cached to avoid an
 * infinite loop" in development, and the loop ends with a "Maximum update
 * depth exceeded" error.
 */
export type WindowSize = { readonly width: number; readonly height: number };

export type WindowSizeStore = {
  subscribe: (onChange: () => void) => () => void;
  getSnapshot: () => WindowSize;
  getServerSnapshot: () => WindowSize | null;
};

export function createWindowSizeStore(): WindowSizeStore {
  // The last snapshot handed to React. Replaced, never mutated.
  let cached: WindowSize | null = null;

  return {
    subscribe(onChange) {
      window.addEventListener("resize", onChange);
      return () => window.removeEventListener("resize", onChange);
    },
    getSnapshot() {
      const width = window.innerWidth;
      const height = window.innerHeight;
      if (cached === null || cached.width !== width || cached.height !== height) {
        cached = { width, height }; // a new object only when the size changed
      }
      return cached;
    },
    // The server has no window. `null` renders as "unknown" until hydration.
    getServerSnapshot: () => null,
  };
}

export const windowSizeStore = createWindowSizeStore();
