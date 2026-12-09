import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { DeferredSearch } from "./deferred-search";

// A tiny workload: tests check behavior, not speed. Under act(), React
// finishes each background render before the next keystroke, so dropped
// renders can only be seen in a browser.
const TINY = { lines: 6, rounds: 10 };

describe("DeferredSearch", () => {
  it("shows the input at once and the log from the deferred query", async () => {
    const user = userEvent.setup();
    render(<DeferredSearch {...TINY} />);
    expect(screen.getByText("Type in the search box to search 6 log lines.")).toBeInTheDocument();

    await user.type(screen.getByRole("searchbox", { name: "Search the request log" }), "post");

    expect(screen.getByRole("status", { name: "query" })).toHaveTextContent("“post”");
    expect(screen.getByRole("status", { name: "deferredQuery" })).toHaveTextContent("“post”");
    expect(screen.getByRole("status", { name: "Keystrokes" })).toHaveTextContent("4");
    expect(screen.getByRole("status", { name: "Matching lines" })).toHaveTextContent("1 of 6");
    const log = screen.getByRole("region", { name: "Request log" });
    expect(within(log).getAllByRole("listitem")).toHaveLength(6);
    expect(within(log).getByText("POST").tagName).toBe("MARK");
    // The first render, plus one background render per keystroke. Each urgent
    // render passes the old deferred query, so the memoized log is skipped.
    expect(screen.getByTestId("commit-count")).toHaveTextContent("5");
    expect(screen.queryByText("The log below is stale")).not.toBeInTheDocument();
  });

  it("renders the log in the urgent pass when the switch is off", async () => {
    const user = userEvent.setup();
    render(<DeferredSearch {...TINY} />);

    await user.click(screen.getByRole("switch", { name: "Render the log from useDeferredValue" }));
    await user.type(screen.getByRole("searchbox", { name: "Search the request log" }), "500");

    expect(screen.getByRole("status", { name: "Matching lines" })).toHaveTextContent("1 of 6");
    // The first render, plus one urgent render per keystroke. The background
    // renders pass the same query, so the log is skipped there.
    expect(screen.getByTestId("commit-count")).toHaveTextContent("4");

    await user.clear(screen.getByRole("searchbox", { name: "Search the request log" }));
    expect(screen.getByText("Type in the search box to search 6 log lines.")).toBeInTheDocument();
    expect(screen.queryByRole("region", { name: "Request log" })).not.toBeInTheDocument();
  });
});
