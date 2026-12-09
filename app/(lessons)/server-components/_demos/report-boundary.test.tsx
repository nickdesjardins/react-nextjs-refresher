import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { createEventLogStore } from "@/components/demo/event-log";
import { describeError, ReportErrorPanel } from "./report-boundary";

// The fallback is tested directly with a fake retry and reset: a live
// catchError boundary needs the Next.js router, which tests don't have.
function renderPanel(error: unknown = new Error("The report service timed out.")) {
  const log = createEventLogStore();
  const retry = vi.fn();
  const reset = vi.fn();
  render(<ReportErrorPanel error={error} retry={retry} reset={reset} log={log} />);
  return { log, retry, reset };
}

const messages = (log: ReturnType<typeof createEventLogStore>) => log.getSnapshot().map((entry) => entry.message);

describe("ReportErrorPanel", () => {
  it("announces the failure and logs the caught error once", () => {
    const { log } = renderPanel();

    expect(screen.getByRole("alert")).toHaveTextContent("The weekly report failed to load.");
    expect(messages(log)).toEqual(["catchError caught: The report service timed out."]);
  });

  it("calls retry() from “Try again” and reset() from the reset button", async () => {
    const user = userEvent.setup();
    const { log, retry, reset } = renderPanel();

    await user.click(screen.getByRole("button", { name: "Try again" }));
    expect(retry).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole("button", { name: "Reset without re-fetching" }));
    expect(reset).toHaveBeenCalledTimes(1);

    expect(messages(log)).toEqual([
      "catchError caught: The report service timed out.",
      "retry(): asking the server to render the route again",
      "reset(): rendering the same children again, with the same rejected promise",
    ]);
  });
});

describe("describeError", () => {
  it("reads the message of an Error and stringifies anything else", () => {
    expect(describeError(new Error("boom"))).toBe("boom");
    expect(describeError("plain string")).toBe("plain string");
  });
});
