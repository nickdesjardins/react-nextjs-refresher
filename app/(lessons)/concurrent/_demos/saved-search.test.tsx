import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { SavedSearch } from "./saved-search";

const TINY = { lines: 6, rounds: 10 };

function timelineEntries() {
  return within(screen.getByRole("log", { name: "Timeline" }))
    .getAllByRole("listitem")
    .map((item) => item.textContent ?? "");
}

describe("SavedSearch", () => {
  it("renders the initial value first, then the saved query", async () => {
    const user = userEvent.setup();
    render(<SavedSearch {...TINY} />);

    await user.click(screen.getByRole("button", { name: "Open the saved search “500”" }));

    expect(screen.getByRole("status", { name: "Matching lines" })).toHaveTextContent("1 of 6");
    expect(screen.getByTestId("commit-count")).toHaveTextContent("2");
    const entries = timelineEntries();
    expect(entries).toHaveLength(3);
    expect(entries[0]).toContain("Clicked “Open the saved search”");
    expect(entries[1]).toContain("Panel on screen with the initial value");
    expect(entries[2]).toContain("Results for “500” on screen");
  });

  it("renders the saved query straight away without an initial value", async () => {
    const user = userEvent.setup();
    render(<SavedSearch {...TINY} />);

    await user.click(screen.getByRole("switch", { name: "Pass an initial value to useDeferredValue" }));
    await user.click(screen.getByRole("button", { name: "Open the saved search “500”" }));

    expect(screen.getByTestId("commit-count")).toHaveTextContent("1");
    const entries = timelineEntries();
    expect(entries).toHaveLength(2);
    expect(entries[1]).toContain("Results for “500” on screen");

    await user.click(screen.getByRole("button", { name: "Close the saved search" }));
    expect(screen.queryByRole("region", { name: "Request log" })).not.toBeInTheDocument();
    expect(timelineEntries().at(-1)).toContain("Closed the saved search");
  });
});
