import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Activity } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ActivityProbe } from "./activity-probe";

/** Stands in for the lessons page: visible, or hidden by Next while you're elsewhere. */
function LessonsPage({ visible }: { visible: boolean }) {
  return (
    <Activity mode={visible ? "visible" : "hidden"}>
      <ActivityProbe />
    </Activity>
  );
}

describe("ActivityProbe", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("keeps its clicks while hidden, and its timer pauses until it is shown again", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    const { rerender } = render(<LessonsPage visible />);

    await user.click(screen.getByRole("button", { name: "Add a click" }));
    act(() => {
      vi.advanceTimersByTime(3000);
    });
    expect(screen.getByRole("status", { name: "Seconds visible" })).toHaveTextContent("3");

    rerender(<LessonsPage visible={false} />);
    act(() => {
      vi.advanceTimersByTime(10_000);
    });
    rerender(<LessonsPage visible />);

    expect(screen.getByRole("status", { name: "Clicks" })).toHaveTextContent("1");
    expect(screen.getByRole("status", { name: "Seconds visible" })).toHaveTextContent("3");
    const log = screen.getByRole("log", { name: "This page’s effect" });
    expect(log).toHaveTextContent("Effect cleanup ran at");
    expect(log.textContent?.match(/Effect setup ran at/g)).toHaveLength(2);
  });
});
