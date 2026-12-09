import { useEffect, useReducer } from "react";

/**
 * useStopwatch, the custom hook of /hooks#custom-hooks.
 *
 * No "use client": a module that only exports hooks only needs to be
 * imported from Client Components. The directive marks component entry points.
 *
 * - Built from two built-in hooks: useReducer (state) and useEffect (interval).
 * - The clock is read in event handlers and in the interval callback, never
 *   during render. The time travels inside the action, so the reducer stays
 *   pure and the tests can feed it made-up times.
 * - Elapsed time is computed from when you pressed Start, not by counting
 *   ticks. Missed ticks (a hidden page, a throttled background tab) can't
 *   make it wrong; the next tick catches up.
 */

export type StopwatchState = {
  /** performance.now() when the current run started, or null while stopped. */
  startedAt: number | null;
  /** performance.now() at the latest tick of the current run. */
  now: number;
  /** Time from earlier runs, kept across Stop and Start. */
  bankedMs: number;
};

export type StopwatchAction =
  | { type: "started"; at: number }
  | { type: "ticked"; at: number }
  | { type: "stopped"; at: number }
  | { type: "reset" };

export const initialStopwatch: StopwatchState = { startedAt: null, now: 0, bankedMs: 0 };

export function stopwatchReducer(state: StopwatchState, action: StopwatchAction): StopwatchState {
  switch (action.type) {
    case "started":
      return state.startedAt === null ? { ...state, startedAt: action.at, now: action.at } : state;
    case "ticked":
      return state.startedAt === null ? state : { ...state, now: action.at };
    case "stopped":
      return state.startedAt === null
        ? state
        : { startedAt: null, now: action.at, bankedMs: state.bankedMs + (action.at - state.startedAt) };
    case "reset":
      return initialStopwatch;
  }
}

export function getElapsedMs(state: StopwatchState): number {
  return state.bankedMs + (state.startedAt === null ? 0 : state.now - state.startedAt);
}

/** Minutes, seconds and tenths: 65300 becomes "1:05.3". */
export function formatElapsed(ms: number): string {
  const tenths = Math.floor(ms / 100);
  const minutes = Math.floor(tenths / 600);
  const seconds = Math.floor((tenths % 600) / 10);
  return `${minutes}:${String(seconds).padStart(2, "0")}.${tenths % 10}`;
}

export function useStopwatch(tickMs = 100) {
  const [state, dispatch] = useReducer(stopwatchReducer, initialStopwatch);
  const running = state.startedAt !== null;

  // While running, tick so the component re-renders. The cleanup clears the
  // interval when `running` turns false, on unmount, and when Next hides the
  // page; the effect sets up a new interval when the page is shown again.
  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => dispatch({ type: "ticked", at: performance.now() }), tickMs);
    return () => window.clearInterval(id);
  }, [running, tickMs]);

  function start() {
    dispatch({ type: "started", at: performance.now() });
  }

  function stop() {
    dispatch({ type: "stopped", at: performance.now() });
  }

  function reset() {
    dispatch({ type: "reset" });
  }

  return { elapsedMs: getElapsedMs(state), running, start, stop, reset };
}
