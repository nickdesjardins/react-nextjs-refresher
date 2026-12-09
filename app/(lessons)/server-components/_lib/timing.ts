import "server-only";
import { cache } from "react";

/**
 * Server-side timing for the streaming demos.
 *
 * React's cache() memoizes per server request: the first call during a
 * request runs the function, every later call in the same request gets the
 * same result, and the next request starts over. So every panel that calls
 * getRequestStart() while one request renders shares one start time.
 *
 * performance.now() is allowed while prerendering (Date.now() is not), but
 * callers still read it after `await io()`, so the start belongs to the
 * request rather than to the build or to an earlier render stage.
 *
 * The reads live here, not in component bodies: the React Compiler lint
 * (react-hooks/purity) flags performance.now() inside a component.
 */
const getRequestStart = cache((): number => performance.now());

/** Milliseconds since the first getRequestStart() call of the current request. */
export function msSinceRequestStart(): number {
  return Math.round(performance.now() - getRequestStart());
}

export type Timed<T> = {
  value: T;
  /** When the load began, in ms since the request's start. */
  startedAt: number;
  /** When the load finished, in ms since the request's start. */
  readyAt: number;
};

/** Runs `load` and records when it started and finished, relative to the request's start. */
export async function timed<T>(load: () => Promise<T>): Promise<Timed<T>> {
  const startedAt = msSinceRequestStart();
  const value = await load();
  return { value, startedAt, readyAt: msSinceRequestStart() };
}
