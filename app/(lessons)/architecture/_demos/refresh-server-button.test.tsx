import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { RefreshServerButton } from "./refresh-server-button";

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

describe("RefreshServerButton", () => {
  it("asks the router to re-render the Server Components", async () => {
    const user = userEvent.setup();
    render(<RefreshServerButton />);

    await user.click(screen.getByRole("button", { name: "Refresh with router.refresh()" }));

    expect(refresh).toHaveBeenCalledTimes(1);
  });
});
