import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { TransitionTabs } from "./transition-tabs";

// A tiny workload: tests check behavior, not speed. Vitest renders inside
// act(), which also turns off React's time slicing, so interruption itself
// can only be seen in a browser.
const TINY = { rows: 3, rounds: 10 };

describe("TransitionTabs", () => {
  it("highlights the clicked tab, shows its panel, and logs both", async () => {
    const user = userEvent.setup();
    render(<TransitionTabs {...TINY} />);

    await user.click(screen.getByRole("button", { name: "Changelog (slow)" }));

    expect(screen.getByRole("button", { name: "Changelog (slow)" })).toHaveAttribute("aria-pressed", "true");
    expect(within(screen.getByRole("region", { name: "Changelog" })).getAllByRole("listitem")).toHaveLength(3);
    expect(screen.getByRole("status", { name: "isPending" })).toHaveTextContent("false");
    const timeline = screen.getByRole("log", { name: "Timeline" });
    expect(timeline).toHaveTextContent("“Changelog (slow)” highlighted");
    expect(timeline).toHaveTextContent("“Changelog (slow)” panel on screen");
  });

  it("ends the race on Settings, with or without the transition", async () => {
    // Real timers on purpose: the race timer must fire inside act() so React
    // flushes both clicks before the assertions. Node runs timers in due
    // order, so the 20 ms race timer always fires before the 60 ms wait ends.
    const user = userEvent.setup();
    render(<TransitionTabs {...TINY} />);
    const race = screen.getByRole("button", { name: "Open the changelog, then Settings 20 ms later" });

    for (const withTransition of [true, false]) {
      if (!withTransition) {
        await user.click(screen.getByRole("switch", { name: "Wrap the panel update in startTransition" }));
      }
      await user.click(race);
      await act(async () => {
        await new Promise((resolve) => setTimeout(resolve, 60));
      });

      expect(screen.getByRole("button", { name: "Settings" })).toHaveAttribute("aria-pressed", "true");
      expect(screen.getByText(/Leave the changelog for this one/)).toBeInTheDocument();
      expect(screen.queryByRole("region", { name: "Changelog" })).not.toBeInTheDocument();
      expect(screen.getByRole("log", { name: "Timeline" })).toHaveTextContent("Race: the timer for 20 ms fired");
    }
  });
});
