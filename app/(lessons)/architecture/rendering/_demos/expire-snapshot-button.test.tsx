import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ExpireSnapshotButton } from "./expire-snapshot-button";

// The real module is a "use server" file that calls updateTag(); the test only
// needs to know the button calls it and waits for it.
const { expireSnapshot } = vi.hoisted(() => ({ expireSnapshot: vi.fn<() => Promise<void>>() }));
vi.mock("../_lib/actions", () => ({ expireSnapshot }));

describe("ExpireSnapshotButton", () => {
  it("calls the Server Action and shows a status until it finishes", async () => {
    let finish!: () => void;
    expireSnapshot.mockImplementation(
      () =>
        new Promise<void>((resolve) => {
          finish = resolve;
        }),
    );
    const user = userEvent.setup();
    render(<ExpireSnapshotButton />);
    expect(screen.getByRole("status")).toHaveTextContent("");

    await user.click(screen.getByRole("button", { name: "Expire the cache tag" }));

    expect(expireSnapshot).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("status")).toHaveTextContent("Running updateTag, then refilling the cache…");

    await act(async () => finish());
    expect(screen.getByRole("status")).toHaveTextContent("");
  });
});
