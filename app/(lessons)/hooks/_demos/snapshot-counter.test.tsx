import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SnapshotCounter } from "./snapshot-counter";

const VALUE_BUTTON = "setCount(count + 1) ×3";
const UPDATER_BUTTON = "setCount((c) => c + 1) ×3";

describe("SnapshotCounter", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("adds 1 with the value form and 3 with the updater form", async () => {
    const user = userEvent.setup();
    render(<SnapshotCounter />);
    const count = screen.getByRole("status", { name: "Count" });

    await user.click(screen.getByRole("button", { name: VALUE_BUTTON }));
    expect(count).toHaveTextContent("1");

    await user.click(screen.getByRole("button", { name: UPDATER_BUTTON }));
    expect(count).toHaveTextContent("4");
  });

  it("renders once per click, however many setters run", async () => {
    const user = userEvent.setup();
    render(<SnapshotCounter />);

    await user.click(screen.getByRole("button", { name: UPDATER_BUTTON }));
    // One commit for the mount, one for the three batched updates.
    expect(screen.getByTestId("commit-count")).toHaveTextContent("2");
  });

  it("keeps the count from the render that scheduled the timeout", async () => {
    // shouldAdvanceTime: Testing Library waits on a setTimeout(0) after each
    // event and only fast-forwards it automatically under Jest. Letting the
    // fake clock follow real time keeps that wait from hanging under Vitest.
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    render(<SnapshotCounter />);

    await user.click(screen.getByRole("button", { name: "Read count in 3 seconds" }));
    await user.click(screen.getByRole("button", { name: UPDATER_BUTTON }));
    act(() => {
      vi.advanceTimersByTime(3000);
    });

    expect(screen.getByRole("status", { name: "Count" })).toHaveTextContent("3");
    expect(screen.getByRole("log", { name: "What each click asked for" })).toHaveTextContent(
      "the timeout still sees count = 0",
    );
  });
});
