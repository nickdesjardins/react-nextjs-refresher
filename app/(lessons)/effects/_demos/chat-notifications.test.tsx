import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { logLines } from "../_lib/test-helpers";
import { ChatNotificationsDemo, resetChatNotificationsDemo } from "./chat-notifications";

const DEPENDENCY_LOG = "Log with theme as a dependency";
const EFFECT_EVENT_LOG = "Log with an Effect Event";

function finishConnecting() {
  act(() => {
    vi.advanceTimersByTime(1000);
  });
}

describe("ChatNotificationsDemo", () => {
  beforeEach(() => {
    resetChatNotificationsDemo();
    vi.useFakeTimers({ shouldAdvanceTime: true });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("reconnects on a theme change only when the theme is a dependency", async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    render(<ChatNotificationsDemo />);
    finishConnecting();
    const effectEventBefore = logLines(EFFECT_EVENT_LOG);
    expect(effectEventBefore.at(-1)).toBe("Notification in the light theme: Connected to “general”");

    await user.selectOptions(screen.getByRole("combobox", { name: "Notification theme" }), "dark");
    finishConnecting();

    expect(logLines(DEPENDENCY_LOG).slice(-4)).toEqual([
      "Disconnected from “general”",
      "Connecting to “general”…",
      "Connected to “general”",
      "Notification in the dark theme: Connected to “general”",
    ]);
    expect(logLines(EFFECT_EVENT_LOG)).toEqual(effectEventBefore);
  });

  it("lets the Effect Event read the latest theme on the next connection", async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    render(<ChatNotificationsDemo />);
    finishConnecting();

    await user.selectOptions(screen.getByRole("combobox", { name: "Notification theme" }), "dark");
    await user.selectOptions(screen.getByRole("combobox", { name: "Room" }), "travel");
    finishConnecting();

    expect(logLines(EFFECT_EVENT_LOG).at(-1)).toBe("Notification in the dark theme: Connected to “travel”");
  });
});
