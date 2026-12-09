import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { CartDemo } from "./cart-demo";

/** Render count shown in a consumer's box. */
function renders(name: "CartCount" | "CartButtons" | "ProductBlurb") {
  return within(screen.getByRole("region", { name: `<${name}>` })).getByTestId("commit-count").textContent;
}

async function setup(switches: { memoize?: boolean; split?: boolean } = {}) {
  const user = userEvent.setup();
  render(<CartDemo />);
  if (switches.memoize) await user.click(screen.getByRole("switch", { name: "Memoize the value" }));
  if (switches.split) await user.click(screen.getByRole("switch", { name: "Split into two contexts" }));
  return {
    user,
    addItem: () => user.click(screen.getByRole("button", { name: "Add an item" })),
    rerenderProvider: () => user.click(screen.getByRole("button", { name: "Re-render the provider" })),
  };
}

describe("CartDemo", () => {
  it("with both switches off, a provider re-render reaches every consumer, but not children that read nothing", async () => {
    const { rerenderProvider } = await setup();

    await rerenderProvider();

    expect(renders("CartCount")).toBe("2");
    expect(renders("CartButtons")).toBe("2");
    expect(renders("ProductBlurb")).toBe("1");
  });

  it("memoizing stops provider re-renders from reaching consumers, but one context still couples them", async () => {
    const { addItem, rerenderProvider } = await setup({ memoize: true });

    await rerenderProvider();
    expect(renders("CartCount")).toBe("1");
    expect(renders("CartButtons")).toBe("1");

    await addItem();
    expect(screen.getByRole("status", { name: "Items in the cart" })).toHaveTextContent("1");
    expect(renders("CartCount")).toBe("2");
    expect(renders("CartButtons")).toBe("2"); // it never shows the items, yet it re-renders
  });

  it("splitting needs memoizing too: then only the state reader re-renders when the cart changes", async () => {
    const splitOnly = await setup({ split: true });
    await splitOnly.addItem();
    expect(renders("CartButtons")).toBe("2"); // a fresh actions object on every render
  });

  it("split and memoized: adding an item re-renders only the state reader", async () => {
    const { addItem, rerenderProvider } = await setup({ memoize: true, split: true });

    await addItem();
    expect(screen.getByRole("status", { name: "Items in the cart" })).toHaveTextContent("1");
    expect(renders("CartCount")).toBe("2");
    expect(renders("CartButtons")).toBe("1");

    await rerenderProvider();
    expect(renders("CartCount")).toBe("2");
    expect(renders("CartButtons")).toBe("1");
    expect(renders("ProductBlurb")).toBe("1");
  });
});
