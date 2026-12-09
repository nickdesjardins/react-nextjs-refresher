import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { CounterIsland } from "./counter-island";

describe("CounterIsland", () => {
  it("starts at zero with Reset disabled", () => {
    render(<CounterIsland />);

    expect(screen.getByRole("status", { name: "Clicks" })).toHaveTextContent("0");
    expect(screen.getByRole("button", { name: "Reset" })).toBeDisabled();
  });

  it("counts clicks and resets to zero", async () => {
    const user = userEvent.setup();
    render(<CounterIsland />);
    const output = screen.getByRole("status", { name: "Clicks" });

    await user.click(screen.getByRole("button", { name: "Add one" }));
    await user.click(screen.getByRole("button", { name: "Add one" }));
    expect(output).toHaveTextContent("2");

    const reset = screen.getByRole("button", { name: "Reset" });
    expect(reset).toBeEnabled();
    await user.click(reset);
    expect(output).toHaveTextContent("0");
    expect(reset).toBeDisabled();
  });
});
