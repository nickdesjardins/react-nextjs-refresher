import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PendingHint } from "./pending-hint";

// Under Vitest, next/link resolves to its Pages Router build, where
// useLinkStatus() always reports { pending: false }. Drive it by hand.
const { linkStatus } = vi.hoisted(() => ({ linkStatus: { pending: false } }));

vi.mock("next/link", () => ({
  useLinkStatus: () => ({ pending: linkStatus.pending }),
}));

describe("PendingHint", () => {
  afterEach(() => {
    linkStatus.pending = false;
  });

  it("announces loading only while the link is pending", () => {
    const { rerender } = render(<PendingHint />);
    expect(screen.queryByRole("status")).not.toBeInTheDocument();

    linkStatus.pending = true;
    rerender(<PendingHint />);
    expect(screen.getByRole("status")).toHaveTextContent("Loading");
  });

  it("reports changes, not the initial value", () => {
    const onPendingChange = vi.fn();
    const { rerender } = render(<PendingHint onPendingChange={onPendingChange} />);
    expect(onPendingChange).not.toHaveBeenCalled();

    linkStatus.pending = true;
    rerender(<PendingHint onPendingChange={onPendingChange} />);
    linkStatus.pending = false;
    rerender(<PendingHint onPendingChange={onPendingChange} />);

    expect(onPendingChange.mock.calls).toEqual([[true], [false]]);
  });
});
