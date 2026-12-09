import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  formatElapsed,
  getElapsedMs,
  initialStopwatch,
  type StopwatchAction,
  stopwatchReducer,
  type StopwatchState,
  useStopwatch,
} from "./use-stopwatch";

describe("stopwatchReducer", () => {
  it("banks time across runs and ignores actions that don't apply", () => {
    const actions: StopwatchAction[] = [
      { type: "ticked", at: 50 }, // stopped: ignored
      { type: "started", at: 100 },
      { type: "started", at: 400 }, // already running: ignored
      { type: "ticked", at: 700 },
      { type: "stopped", at: 1100 }, // first run: 1000 ms
      { type: "stopped", at: 5000 }, // already stopped: ignored
      { type: "started", at: 9000 },
      { type: "ticked", at: 9250 }, // second run so far: 250 ms
    ];
    const states = actions.reduce<StopwatchState[]>(
      (all, action) => [...all, stopwatchReducer(all[all.length - 1], action)],
      [initialStopwatch],
    );

    expect(states[1]).toBe(states[0]);
    expect(getElapsedMs(states[4])).toBe(600);
    expect(states[3]).toBe(states[2]);
    expect(getElapsedMs(states[5])).toBe(1000);
    expect(states[6]).toBe(states[5]);
    expect(getElapsedMs(states[8])).toBe(1250);
    expect(stopwatchReducer(states[8], { type: "reset" })).toBe(initialStopwatch);
  });

  it("formats minutes, seconds and tenths", () => {
    expect(formatElapsed(0)).toBe("0:00.0");
    expect(formatElapsed(9_999)).toBe("0:09.9");
    expect(formatElapsed(65_300)).toBe("1:05.3");
  });
});

describe("useStopwatch", () => {
  // No user-event here, so plain fake timers: performance.now() and
  // setInterval move only when the test advances them.
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("runs, stops and resets, and clears its interval when stopped", () => {
    const { result } = renderHook(() => useStopwatch(100));

    act(() => result.current.start());
    act(() => {
      vi.advanceTimersByTime(1500);
    });
    expect(result.current.running).toBe(true);
    expect(result.current.elapsedMs).toBe(1500);

    act(() => result.current.stop());
    expect(vi.getTimerCount()).toBe(0); // the effect's cleanup cleared the interval
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(result.current.elapsedMs).toBe(1500);

    act(() => result.current.reset());
    expect(result.current.elapsedMs).toBe(0);
  });

  it("gives every call its own state", () => {
    const first = renderHook(() => useStopwatch());
    const second = renderHook(() => useStopwatch());

    act(() => first.result.current.start());
    act(() => {
      vi.advanceTimersByTime(800);
    });
    expect(first.result.current.elapsedMs).toBe(800);
    expect(second.result.current.running).toBe(false);
    expect(second.result.current.elapsedMs).toBe(0);
  });

  it("clears the interval on unmount", () => {
    const { result, unmount } = renderHook(() => useStopwatch());
    act(() => result.current.start());
    expect(vi.getTimerCount()).toBe(1);
    unmount();
    expect(vi.getTimerCount()).toBe(0);
  });
});
