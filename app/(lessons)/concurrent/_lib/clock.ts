/**
 * Clock helpers for the demo timelines on /concurrent.
 *
 * Call them from event handlers, timers and effects only, never while
 * rendering: a render has to give the same output every time it runs, and
 * the clock changes between calls.
 *
 * Plain module: no React.
 */

/** Milliseconds from the page's time origin, with sub-millisecond precision. */
export function now(): number {
  return performance.now();
}

/** Whole milliseconds since `start`, a value from `now()`. */
export function since(start: number): number {
  return Math.round(now() - start);
}
