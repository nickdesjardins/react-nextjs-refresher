import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useTypingTest, wordsPerMinute } from "./use-typing-test";

describe("useTypingTest", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("starts the stopwatch on the first keystroke and stops it when the text matches", () => {
    const { result } = renderHook(() => useTypingTest("abc"));
    expect(result.current.elapsedMs).toBe(0);

    act(() => result.current.type("a"));
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    act(() => result.current.type("ax"));
    expect(result.current.onTrack).toBe(false);

    act(() => result.current.type("a"));
    act(() => result.current.type("ab"));
    act(() => {
      vi.advanceTimersByTime(500);
    });
    act(() => result.current.type("abc"));
    expect(result.current.done).toBe(true);
    expect(result.current.elapsedMs).toBe(1500);

    // Stopped: time no longer moves, and further typing is ignored.
    act(() => {
      vi.advanceTimersByTime(2000);
    });
    act(() => result.current.type("abcd"));
    expect(result.current.elapsedMs).toBe(1500);
    expect(result.current.typed).toBe("abc");
  });

  it("restarts from zero", () => {
    const { result } = renderHook(() => useTypingTest("abc"));
    act(() => result.current.type("abc"));
    act(() => result.current.restart());
    expect(result.current.typed).toBe("");
    expect(result.current.done).toBe(false);
    expect(result.current.elapsedMs).toBe(0);
  });

  it("computes words per minute from five-character words", () => {
    expect(wordsPerMinute(30, 6_000)).toBe(60);
    expect(wordsPerMinute(30, 0)).toBe(0);
  });
});
