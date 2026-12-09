import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { StopwatchPanels } from "./stopwatch-panels";

describe("StopwatchPanels", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("keeps a separate stopwatch in each component", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    render(<StopwatchPanels />);

    await user.click(screen.getByRole("button", { name: "Start the stopwatch" }));
    act(() => {
      vi.advanceTimersByTime(1200);
    });

    expect(screen.getByRole("timer", { name: "Stopwatch time" })).not.toHaveTextContent("0:00.0");
    expect(screen.getByRole("timer", { name: "Typing time" })).toHaveTextContent("0:00.0");
    expect(screen.getByRole("button", { name: "Stop the stopwatch" })).toBeInTheDocument();
  });

  it("finishes the typing test when the sentence matches", async () => {
    const user = userEvent.setup();
    render(<StopwatchPanels />);

    await user.type(screen.getByRole("textbox", { name: "Type the sentence above" }), "Hooks share logic, not state.");
    expect(screen.getByText(/^Done in .* words per minute\.$/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Start the stopwatch" })).toBeInTheDocument();
  });
});
