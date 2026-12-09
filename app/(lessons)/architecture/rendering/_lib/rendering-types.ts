/**
 * Plain shared module for /architecture/rendering: types, constants and pure
 * helpers. No "use client" or "server-only": Server Components, Client
 * Components, the "use server" actions file and tests all import it.
 */

/** Lesson 2: what the request-time promise resolves to. */
export type Greeting = {
  text: string;
  /** ISO timestamp taken on the server after `await io()`. */
  resolvedAt: string;
};

/** Lesson 2: what the Server Action returns to the Client Component. */
export type PingResult = {
  nodeVersion: string;
  /** ISO timestamp taken on the server while the action ran. */
  ranAt: string;
};

/** Lesson 5: the cached value. */
export type Snapshot = {
  /** ISO timestamp captured when the cache entry was filled. */
  generatedAt: string;
  fillMs: number;
};

/** Cache tags are namespaced by module (see the builder spec). */
export const SNAPSHOT_TAG = "rendering:snapshot";

/** Fake latency paid each time the lesson 5 cache entry is filled. */
export const SNAPSHOT_FILL_MS = 800;

/** Lesson 4: one streamed panel and the fake query time behind it. */
export type StreamPanel = {
  id: string;
  label: string;
  delayMs: number;
};

export const STREAM_PANELS: readonly StreamPanel[] = [
  { id: "fast", label: "Fast query", delayMs: 500 },
  { id: "medium", label: "Medium query", delayMs: 1500 },
  { id: "slow", label: "Slow query", delayMs: 2500 },
];

const ISO_TIME = /^\d{4}-\d{2}-\d{2}T(\d{2}:\d{2}:\d{2}\.\d{3})Z$/;

/**
 * "2026-12-09T10:42:13.512Z" becomes "10:42:13.512 UTC".
 * Slicing the ISO string (instead of toLocaleTimeString) gives the same text
 * on the server and in the browser, so hydration never mismatches.
 */
export function utcTime(iso: string): string {
  const match = ISO_TIME.exec(iso);
  return match ? `${match[1]} UTC` : iso;
}

/** 500 becomes "500 ms", 1500 becomes "1.5 s". */
export function formatDelay(ms: number): string {
  return ms < 1000 ? `${ms} ms` : `${(ms / 1000).toFixed(1)} s`;
}
