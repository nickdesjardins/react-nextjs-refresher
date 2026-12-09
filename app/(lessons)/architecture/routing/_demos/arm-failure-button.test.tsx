import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Activity } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { ArmResult } from "../_lib/arm-result";
import { ArmFailureButton } from "./arm-failure-button";

const { armFailingPostAction } = vi.hoisted(() => ({
  armFailingPostAction: vi.fn<() => Promise<ArmResult>>(),
}));

// The real module is a "use server" file that reaches server-only code.
vi.mock("../_lib/actions", () => ({ armFailingPostAction }));

const ARMED: ArmResult = { message: "Armed. The next request this server gets for the post will throw, whoever sends it." };

beforeEach(() => {
  armFailingPostAction.mockReset();
});

describe("ArmFailureButton", () => {
  it("calls the Server Action and shows its message", async () => {
    armFailingPostAction.mockResolvedValue(ARMED);
    const user = userEvent.setup();
    render(<ArmFailureButton />);
    expect(screen.getByRole("status")).toHaveTextContent("");

    await user.click(screen.getByRole("button", { name: "Make the next request fail" }));

    expect(armFailingPostAction).toHaveBeenCalledTimes(1);
    expect(await screen.findByText(ARMED.message)).toBeInTheDocument();
  });

  it("shows a pending state and disables the button until the action returns", async () => {
    let finish!: (result: ArmResult) => void;
    armFailingPostAction.mockImplementation(
      () =>
        new Promise<ArmResult>((resolve) => {
          finish = resolve;
        }),
    );
    const user = userEvent.setup();
    render(<ArmFailureButton />);
    const button = screen.getByRole("button", { name: "Make the next request fail" });

    await user.click(button);
    expect(screen.getByRole("status")).toHaveTextContent("Arming the post…");
    expect(button).toBeDisabled();

    await act(async () => finish(ARMED));
    expect(screen.getByRole("status")).toHaveTextContent(ARMED.message);
    expect(button).toBeEnabled();
  });

  it("forgets the message while the page is hidden, because it may be stale by then", async () => {
    armFailingPostAction.mockResolvedValue(ARMED);
    const user = userEvent.setup();
    const { rerender } = render(
      <Activity mode="visible">
        <ArmFailureButton />
      </Activity>,
    );
    await user.click(screen.getByRole("button", { name: "Make the next request fail" }));
    expect(await screen.findByText(ARMED.message)).toBeInTheDocument();

    rerender(
      <Activity mode="hidden">
        <ArmFailureButton />
      </Activity>,
    );
    rerender(
      <Activity mode="visible">
        <ArmFailureButton />
      </Activity>,
    );

    expect(screen.getByRole("status")).toHaveTextContent("");
  });
});
