import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { MAX_QUANTITY } from "../_lib/cart";
import { CartDemo } from "./cart-demo";

describe("CartDemo", () => {
  it("applies SAVE10 over $40, then drops it when removing an item takes the subtotal under", async () => {
    const user = userEvent.setup();
    render(<CartDemo />);
    await user.click(screen.getByRole("button", { name: "Add Enamel mug" }));
    await user.click(screen.getByRole("button", { name: "Add Brass pen" }));
    await user.click(screen.getByRole("button", { name: "Add Dot-grid notebook" }));
    await user.type(screen.getByRole("textbox", { name: "Coupon code" }), "save10");
    await user.click(screen.getByRole("button", { name: "Apply the code" }));
    // $45.00 - 10%
    expect(screen.getByRole("status", { name: "Total" })).toHaveTextContent("$40.50");

    await user.click(screen.getByRole("button", { name: "Remove Enamel mug" }));
    expect(screen.getByRole("status", { name: "Total" })).toHaveTextContent("$33.00");
    expect(screen.getByText(/SAVE10 was removed/)).toBeInTheDocument();
    expect(screen.getByRole("log", { name: "Dispatched actions" })).toHaveTextContent(
      'dispatch({ type: "removed", productId: "mug" })',
    );
  });

  it("returns the same state at the quantity cap, so the component doesn't re-render", async () => {
    const user = userEvent.setup();
    render(<CartDemo />);
    await user.click(screen.getByRole("button", { name: "Add Canvas tote" }));
    const oneMore = screen.getByRole("button", { name: "One more Canvas tote" });
    for (let quantity = 1; quantity < MAX_QUANTITY; quantity++) await user.click(oneMore);
    expect(screen.getByRole("status", { name: "Quantity of Canvas tote" })).toHaveTextContent(String(MAX_QUANTITY));
    const rendersAtCap = screen.getByTestId("commit-count").textContent ?? "";

    await user.click(oneMore);
    expect(screen.getByTestId("commit-count")).toHaveTextContent(rendersAtCap);
    expect(screen.getByRole("log", { name: "Dispatched actions" })).toHaveTextContent("Same state object returned");
  });
});
