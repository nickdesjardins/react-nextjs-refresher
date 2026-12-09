import { act, render, screen } from "@testing-library/react";
import userEvent, { type UserEvent } from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PROFILE_DELAY_MS, SAVE_DELAY_MS, SAVE_FAILED_MESSAGE } from "../_lib/settings";
import { AsyncSettingsDemo } from "./async-settings";

/**
 * Moves the fake clock inside act(), so React flushes what the timers start.
 * Under load, shouldAdvanceTime can fire a timer before this runs, outside
 * act(). So the checks for a new state that follow use findBy*, which waits.
 */
async function advance(ms: number) {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(ms);
  });
}

async function saveName(user: UserEvent, name: string) {
  const input = screen.getByRole("textbox", { name: "Display name" });
  await user.clear(input);
  await user.type(input, name);
  await user.click(screen.getByRole("button", { name: "Save settings" }));
}

describe("AsyncSettingsDemo", () => {
  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("keeps the old card, and isPending, until the new card is ready", async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    render(<AsyncSettingsDemo />);

    await saveName(user, "Grace Hopper");
    expect(screen.getByRole("button", { name: "Saving…" })).toBeDisabled();

    await advance(SAVE_DELAY_MS);
    // Saved, but the card's request is still loading: the transition waits.
    expect(screen.getByRole("button", { name: "Saving…" })).toBeDisabled();
    expect(screen.getByRole("region", { name: "Profile card" })).toHaveTextContent("Ada Lovelace");
    expect(screen.queryByText("Loading the profile card…")).not.toBeInTheDocument();

    await advance(PROFILE_DELAY_MS);
    // The button and the new card commit together, at the end of the transition.
    expect(await screen.findByRole("button", { name: "Save settings" })).toBeEnabled();
    expect(screen.getByRole("region", { name: "Profile card" })).toHaveTextContent("Grace Hopper");
    expect(screen.getByRole("log", { name: "Save timeline" })).not.toHaveTextContent("Suspense fallback");
  });

  it("shows the fallback and ends isPending early when the update after await isn't wrapped", async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    render(<AsyncSettingsDemo />);

    await user.click(screen.getByRole("switch", { name: "Wrap the update after await in startTransition" }));
    await saveName(user, "Grace Hopper");

    await advance(SAVE_DELAY_MS);
    // The urgent card update swaps the card for its fallback...
    expect(await screen.findByText("Loading the profile card…")).toBeInTheDocument();
    expect(screen.queryByRole("region", { name: "Profile card" })).not.toBeInTheDocument();
    // ...and isPending ends while the fallback is still showing.
    expect(await screen.findByRole("button", { name: "Save settings" })).toBeEnabled();
    expect(screen.getByText("Loading the profile card…")).toBeInTheDocument();

    await advance(PROFILE_DELAY_MS);
    expect(await screen.findByRole("region", { name: "Profile card" })).toHaveTextContent("Grace Hopper");
    expect(screen.getByRole("log", { name: "Save timeline" })).toHaveTextContent("Suspense fallback");
  });

  it("sends a failed save to the error boundary, and reset() brings the form back", async () => {
    // React logs errors that a boundary catches. Keep the test output quiet.
    vi.spyOn(console, "error").mockImplementation(() => {});
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    render(<AsyncSettingsDemo />);

    await user.click(screen.getByRole("switch", { name: "Make saves fail" }));
    await saveName(user, "Grace Hopper");
    await advance(SAVE_DELAY_MS);

    expect(await screen.findByRole("alert")).toHaveTextContent(SAVE_FAILED_MESSAGE);
    expect(screen.queryByRole("form", { name: "Settings" })).not.toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Profile card" })).toHaveTextContent("Ada Lovelace");

    await user.click(screen.getByRole("button", { name: "Back to the form" }));
    // The draft lives outside the boundary, so it survives the error.
    expect(screen.getByRole("textbox", { name: "Display name" })).toHaveValue("Grace Hopper");
    expect(screen.getByRole("button", { name: "Save settings" })).toBeEnabled();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });
});
