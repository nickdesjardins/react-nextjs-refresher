import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Activity } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { logLines } from "../_lib/test-helpers";
import { ChatRoomDemo, resetChatRoomDemo } from "./chat-room";

const LOG = "Connection log";

describe("ChatRoomDemo", () => {
  beforeEach(() => {
    resetChatRoomDemo();
    vi.useFakeTimers({ shouldAdvanceTime: true });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("connects, reconnects when the room changes, and disconnects on unmount", async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    render(<ChatRoomDemo />);
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(logLines(LOG)).toEqual(["Connecting to “general”…", "Connected to “general”"]);

    await user.selectOptions(screen.getByRole("combobox", { name: "Room" }), "travel");
    expect(logLines(LOG).slice(2)).toEqual(["Disconnected from “general”", "Connecting to “travel”…"]);

    await user.click(screen.getByRole("switch", { name: "Show the chat room" }));
    expect(logLines(LOG).at(-1)).toBe("Disconnected from “travel” before it finished connecting");
    expect(screen.getByRole("status", { name: "Open connections" })).toHaveTextContent("0");
  });

  it("runs setup, cleanup, setup on mount under Strict Mode and leaves one connection open", () => {
    render(<ChatRoomDemo />, { reactStrictMode: true });

    expect(logLines(LOG)).toEqual([
      "Connecting to “general”…",
      "Disconnected from “general” before it finished connecting",
      "Connecting to “general”…",
    ]);
    expect(screen.getByRole("status", { name: "Open connections" })).toHaveTextContent("1");
  });

  it("disconnects while hidden by Activity and reconnects when shown again", () => {
    const { rerender } = render(
      <Activity mode="visible">
        <ChatRoomDemo />
      </Activity>,
    );
    act(() => {
      vi.advanceTimersByTime(1000);
    });

    rerender(
      <Activity mode="hidden">
        <ChatRoomDemo />
      </Activity>,
    );
    expect(logLines(LOG, true).at(-1)).toBe("Disconnected from “general”");

    rerender(
      <Activity mode="visible">
        <ChatRoomDemo />
      </Activity>,
    );
    expect(logLines(LOG).at(-1)).toBe("Connecting to “general”…");
    // State survived the hide: still the same room, still one connection.
    expect(screen.getByRole("status", { name: "Open connections" })).toHaveTextContent("1");
  });
});
