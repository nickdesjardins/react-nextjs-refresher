import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { incrementWithRevalidateTag, incrementWithUpdateTag } from "../_lib/actions";
import { RevalidationControls } from "./revalidation-controls";

vi.mock("../_lib/actions", () => ({
  incrementOnly: vi.fn(),
  incrementWithRefresh: vi.fn(),
  incrementWithRevalidatePath: vi.fn(),
  incrementWithRevalidateTag: vi.fn(),
  incrementWithUpdateTag: vi.fn(),
  resetCounter: vi.fn(),
}));

afterEach(() => {
  vi.resetAllMocks();
});

describe("RevalidationControls", () => {
  it("runs the matching action, disables every button meanwhile and logs the value it returned", async () => {
    const value = Promise.withResolvers<number>();
    vi.mocked(incrementWithRevalidateTag).mockReturnValue(value.promise);
    const user = userEvent.setup();
    render(<RevalidationControls />);

    await user.click(screen.getByRole("button", { name: "Add 1 with revalidateTag" }));

    expect(incrementWithRevalidateTag).toHaveBeenCalledTimes(1);
    expect(incrementWithUpdateTag).not.toHaveBeenCalled();
    expect(screen.getByText("Running “Add 1 with revalidateTag”…")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Add 1 with updateTag" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Reset to 0" })).toBeDisabled();

    await act(async () => {
      value.resolve(7);
    });

    expect(screen.getByRole("log", { name: "What each action returned" })).toHaveTextContent(
      'revalidateTag(…, "max"): the server counter is now 7',
    );
    expect(screen.getByRole("button", { name: "Add 1 with updateTag" })).toBeEnabled();
  });
});
