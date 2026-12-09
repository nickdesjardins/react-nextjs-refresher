import { act, render, screen } from "@testing-library/react";
import userEvent, { type UserEvent } from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ActivityTabs, POLL_INTERVAL_MS } from "./activity-tabs";

/** Moves the fake clock inside act(), so React flushes the interval's updates. */
async function advance(ms: number) {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(ms);
  });
}

function timeline() {
  return screen.getByRole("log", { name: "Effect timeline" });
}

/** The visible count. Hidden panels are left out of the accessibility tree. */
function mailChecks() {
  return Number(screen.getByRole("status", { name: "Mail checks" }).textContent);
}

async function choose(user: UserEvent, name: string) {
  await user.click(screen.getByRole("button", { name }));
}

async function writeDraftAndComeBack(user: UserEvent) {
  await user.type(screen.getByRole("textbox", { name: "Draft" }), "Hello");
  await choose(user, "Inbox");
  await choose(user, "Compose");
}

describe("ActivityTabs", () => {
  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("loses the draft with conditional rendering", async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    render(<ActivityTabs />);
    await choose(user, "Conditional rendering");

    await writeDraftAndComeBack(user);

    expect(screen.getByRole("textbox", { name: "Draft" })).toHaveValue("");
  });

  it("keeps the draft with Activity, and cleans up effects while a tab is hidden", async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    render(<ActivityTabs />);
    expect(screen.getByRole("button", { name: "Activity" })).toHaveAttribute("aria-pressed", "true");
    // Inbox starts hidden: it renders, but its effect doesn't run yet.
    expect(timeline()).toHaveTextContent("Compose: spell checker connected");
    expect(timeline()).not.toHaveTextContent("Inbox: started checking for mail");

    await user.type(screen.getByRole("textbox", { name: "Draft" }), "Hello");
    await choose(user, "Inbox");
    expect(timeline()).toHaveTextContent("Compose: spell checker disconnected");
    expect(timeline()).toHaveTextContent("Inbox: started checking for mail");

    await advance(POLL_INTERVAL_MS * 2);
    const checksBeforeHiding = mailChecks();
    expect(checksBeforeHiding).toBeGreaterThanOrEqual(2);

    await choose(user, "Compose");
    expect(screen.getByRole("textbox", { name: "Draft" })).toHaveValue("Hello");
    expect(timeline()).toHaveTextContent("Inbox: stopped checking for mail");

    // Hidden by Activity: no polling, and the count is kept for later.
    await advance(POLL_INTERVAL_MS * 5);
    await choose(user, "Inbox");
    expect(mailChecks()).toBe(checksBeforeHiding);
  });

  it("keeps the draft with CSS hidden, but the hidden tab's effects keep running", async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    render(<ActivityTabs />);
    await choose(user, "CSS hidden");

    // Both panels mount at once, so Inbox polls before anyone opens it.
    expect(timeline()).toHaveTextContent("Inbox: started checking for mail");

    await writeDraftAndComeBack(user);
    expect(screen.getByRole("textbox", { name: "Draft" })).toHaveValue("Hello");
    expect(timeline()).not.toHaveTextContent("Inbox: stopped checking for mail");

    await advance(POLL_INTERVAL_MS * 5);
    await choose(user, "Inbox");
    expect(mailChecks()).toBeGreaterThanOrEqual(5);
  });
});
