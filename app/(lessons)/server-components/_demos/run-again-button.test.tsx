import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { RunAgainButton } from "./run-again-button";

const refresh = vi.fn();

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

describe("RunAgainButton", () => {
  it("asks the router to re-render the route on the server", async () => {
    const user = userEvent.setup();
    render(<RunAgainButton />);

    await user.click(screen.getByRole("button", { name: "Run both versions again" }));

    expect(refresh).toHaveBeenCalledTimes(1);
  });
});
