import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { LayoutState } from "./layout-state";
import { PlaygroundEventLog, PlaygroundLogProvider } from "./playground-log";
import { RefreshButton } from "./refresh-button";

const { refresh } = vi.hoisted(() => ({ refresh: vi.fn() }));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ refresh }),
}));

describe("RefreshButton", () => {
  it("asks the router for a fresh server render and logs it, leaving layout state alone", async () => {
    const user = userEvent.setup();
    render(
      <PlaygroundLogProvider>
        <LayoutState />
        <RefreshButton />
        <PlaygroundEventLog />
      </PlaygroundLogProvider>,
    );

    await user.click(screen.getByRole("button", { name: "Add one to the layout counter" }));
    await user.type(screen.getByRole("textbox", { name: "Layout note" }), "kept");
    await user.click(screen.getByRole("button", { name: "Refresh the Server Components" }));

    expect(refresh).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("log", { name: "Playground event log" })).toHaveTextContent("router.refresh()");
    expect(screen.getByRole("status", { name: "Layout counter" })).toHaveTextContent("1");
    expect(screen.getByRole("textbox", { name: "Layout note" })).toHaveValue("kept");
  });
});
