import { act, fireEvent, render, screen } from "@testing-library/react";
import { Activity } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { StaleTickers } from "./stale-tickers";

function counts() {
  return ["Stale closure", "Updater function", "useEffectEvent"].map((title) =>
    screen.getByRole("timer", { name: `${title} count` }).textContent,
  );
}

function advance(ms: number) {
  act(() => {
    vi.advanceTimersByTime(ms);
  });
}

// fireEvent instead of user-event: with plain fake timers, every tick happens
// exactly when the test says so.
describe("StaleTickers", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("runs nothing until you start the tickers", () => {
    render(<StaleTickers />);
    advance(3000);
    expect(counts()).toEqual(["–", "–", "–"]);
    expect(vi.getTimerCount()).toBe(0);
  });

  it("sticks, ignores the new step, or follows it, depending on how the callback reads state", () => {
    render(<StaleTickers />);
    fireEvent.click(screen.getByRole("button", { name: "Start the tickers" }));
    advance(3000);
    expect(counts()).toEqual(["1", "3", "3"]);

    fireEvent.change(screen.getByRole("slider", { name: "Step" }), { target: { value: "3" } });
    advance(2000);
    // Stale: still 0 + 1. Updater: +1 twice. Effect Event: +3 twice.
    expect(counts()).toEqual(["1", "5", "9"]);
  });

  it("restarts every ticker from zero with a new key", () => {
    render(<StaleTickers />);
    fireEvent.click(screen.getByRole("button", { name: "Start the tickers" }));
    advance(2000);
    fireEvent.click(screen.getByRole("button", { name: "Restart the tickers" }));
    expect(counts()).toEqual(["0", "0", "0"]);
    fireEvent.click(screen.getByRole("button", { name: "Stop the tickers" }));
    expect(vi.getTimerCount()).toBe(0);
  });

  it("re-runs each effect with the latest render's closure when Activity shows the page again", () => {
    const { rerender } = render(
      <Activity mode="visible">
        <StaleTickers />
      </Activity>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Start the tickers" }));
    advance(2000);
    fireEvent.change(screen.getByRole("slider", { name: "Step" }), { target: { value: "2" } });
    advance(1000);
    expect(counts()).toEqual(["1", "3", "4"]);

    // Navigating away: Next hides the page, and React cleans up its effects.
    rerender(
      <Activity mode="hidden">
        <StaleTickers />
      </Activity>,
    );
    expect(vi.getTimerCount()).toBe(0);
    advance(5000);

    // Coming back: the effects run again, with closures from the latest render.
    rerender(
      <Activity mode="visible">
        <StaleTickers />
      </Activity>,
    );
    advance(2000);
    // Stale: 1 + 2 = 3, then stuck again. Updater: now adds the current step,
    // 2, on each tick. Effect Event: unchanged behavior, +2 per tick.
    expect(counts()).toEqual(["3", "7", "8"]);
  });
});
