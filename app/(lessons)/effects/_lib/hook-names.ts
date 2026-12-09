/**
 * Data and the pure filter behind /effects#derived-state.
 *
 * A plain module (no React, no "use client"): the demo, its tests and the
 * lesson all use the same function, and calling it during render is safe
 * because it is pure. Same input, same output, nothing mutated.
 */

/** Hooks exported by the `react` package, plus `use` (React documents it as an API), alphabetical. */
export const HOOK_NAMES: readonly string[] = [
  "use",
  "useActionState",
  "useCallback",
  "useContext",
  "useDebugValue",
  "useDeferredValue",
  "useEffect",
  "useEffectEvent",
  "useId",
  "useImperativeHandle",
  "useInsertionEffect",
  "useLayoutEffect",
  "useMemo",
  "useOptimistic",
  "useReducer",
  "useRef",
  "useState",
  "useSyncExternalStore",
  "useTransition",
];

/**
 * Case-insensitive substring match. An empty query matches every name.
 * Returns a new array, so callers can compare results without aliasing.
 */
export function filterHooks(query: string, names: readonly string[] = HOOK_NAMES): string[] {
  const needle = query.trim().toLowerCase();
  return names.filter((name) => name.toLowerCase().includes(needle));
}

/** True when both lists hold the same names in the same order. */
export function sameNames(a: readonly string[], b: readonly string[]): boolean {
  return a.length === b.length && a.every((name, index) => name === b[index]);
}
