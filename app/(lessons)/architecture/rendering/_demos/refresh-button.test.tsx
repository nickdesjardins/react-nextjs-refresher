import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { RefreshButton } from "./refresh-button";

const { refresh } = vi.hoisted(() => ({ refresh: vi.fn<() => unknown>() }));

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    refresh,
    back: vi.fn(),
    forward: vi.fn(),
    prefetch: vi.fn(),
  }),
}));

describe("RefreshButton", () => {
  it("asks the router to render the route again", async () => {
    refresh.mockReset();
    const user = userEvent.setup();
    render(<RefreshButton pendingText="Rendering again…">Stream again</RefreshButton>);
    expect(screen.getByRole("status")).toHaveTextContent("");

    await user.click(screen.getByRole("button", { name: "Stream again" }));

    expect(refresh).toHaveBeenCalledTimes(1);
  });

  it("shows the pending text while the transition is pending", async () => {
    // Stand-in for the router keeping the transition pending until the new
    // payload has rendered: a refresh that settles only when we say so.
    let settle!: () => void;
    refresh.mockReset();
    refresh.mockImplementation(
      () =>
        new Promise<void>((resolve) => {
          settle = resolve;
        }),
    );
    const user = userEvent.setup();
    render(<RefreshButton pendingText="Rendering again…">Reload the data</RefreshButton>);

    await user.click(screen.getByRole("button", { name: "Reload the data" }));
    expect(screen.getByRole("status")).toHaveTextContent("Rendering again…");

    await act(async () => settle());
    expect(screen.getByRole("status")).toHaveTextContent("");
  });
});
