import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { logLines } from "../_lib/test-helpers";
import { UserRaceDemo, resetUserRaceDemo } from "./user-race";

function panel(name: string) {
  return within(screen.getByRole("region", { name }));
}

/** Lets every fake response arrive (Ada, the slowest, answers in 2 s). */
async function letAllResponsesArrive() {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(2500);
  });
}

describe("UserRaceDemo", () => {
  beforeEach(() => {
    resetUserRaceDemo();
    vi.useFakeTimers({ shouldAdvanceTime: true });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("shows the wrong user without cleanup and the right one with the ignore flag", async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    render(<UserRaceDemo />);

    await user.click(screen.getByRole("button", { name: "Ada Park" }));
    await user.click(screen.getByRole("button", { name: "Grace Liu" }));
    await letAllResponsesArrive();

    const withoutCleanup = panel("Without cleanup");
    expect(withoutCleanup.getByText("Ada Park")).toBeInTheDocument();
    expect(withoutCleanup.getByRole("status")).toHaveTextContent("Wrong user: you picked Grace Liu");

    const withIgnoreFlag = panel("With an ignore flag");
    expect(withIgnoreFlag.getByText("Grace Liu")).toBeInTheDocument();
    expect(withIgnoreFlag.getByRole("status")).toHaveTextContent("Shows your pick");
    // The flag drops Ada's response, but the request still ran to the end.
    expect(logLines("Requests with an ignore flag")).toContain("Ada Park arrived after its effect was cleaned up: ignored");
  });

  it("produces the race from the button, even when Ada is already picked", async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    render(<UserRaceDemo />);
    await user.click(screen.getByRole("button", { name: "Ada Park" }));
    await letAllResponsesArrive();

    await user.click(screen.getByRole("button", { name: "Pick two users quickly" }));
    // The second pick fires after 150 ms. Its own act() lets React render it
    // and run its effect before the responses arrive, as a browser would.
    await act(async () => {
      await vi.advanceTimersByTimeAsync(150);
    });
    await letAllResponsesArrive();

    // Alan (slow) was requested first, then Grace (fast).
    expect(panel("Without cleanup").getByText("Alan Reyes")).toBeInTheDocument();
    expect(panel("With an ignore flag").getByText("Grace Liu")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Grace Liu" })).toHaveAttribute("aria-pressed", "true");
  });
});
