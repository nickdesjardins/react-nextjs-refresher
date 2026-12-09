/**
 * Module-level memory for /architecture/navigation#link-and-prefetching.
 *
 * This array lives as long as the page's JavaScript does. A <Link>
 * navigation keeps the same document and the same modules, so the list keeps
 * growing. A plain <a> loads a new document: every module is evaluated again
 * and the list starts over.
 *
 * Exposed as an external store for useSyncExternalStore. recordVisit() is
 * only called from effects, so the server copy of this module stays empty.
 */

export type Visit = { id: number; label: string };

const MAX_VISITS = 12;
const NO_VISITS: readonly Visit[] = [];

let visits: readonly Visit[] = NO_VISITS;
let nextId = 1;
const listeners = new Set<() => void>();

/**
 * Appends a page to the list. A page shown twice in a row counts once, which
 * also absorbs the extra effect run that Strict Mode adds in development.
 */
export function recordVisit(label: string): void {
  if (visits.at(-1)?.label === label) return;
  visits = [...visits, { id: nextId++, label }].slice(-MAX_VISITS);
  listeners.forEach((listener) => listener());
}

export function subscribeToVisits(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getVisits(): readonly Visit[] {
  return visits;
}

export function getServerVisits(): readonly Visit[] {
  return NO_VISITS;
}

/** Test helper: forget every visit. */
export function resetVisits(): void {
  visits = NO_VISITS;
  nextId = 1;
  listeners.forEach((listener) => listener());
}

const clockFormat = new Intl.DateTimeFormat("en-GB", {
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hour12: false,
});

/** "14:03:27": hours, minutes and seconds in the reader's time zone. */
export function formatClock(epochMs: number): string {
  return clockFormat.format(epochMs);
}

let documentLoadedAt: string | undefined;

/**
 * performance.timeOrigin is when the browser started loading this document.
 * It never changes for the life of the document, so the label is computed
 * once and cached, which is what useSyncExternalStore expects from a snapshot.
 */
export function getDocumentLoadedAt(): string {
  documentLoadedAt ??= formatClock(performance.timeOrigin);
  return documentLoadedAt;
}

/** The server has no document: render a placeholder until hydration. */
export function getServerDocumentLoadedAt(): string | null {
  return null;
}

/** timeOrigin never changes, so there is nothing to subscribe to. */
export function subscribeToNothing(): () => void {
  return () => {};
}
