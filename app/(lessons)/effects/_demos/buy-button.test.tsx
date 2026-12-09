import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Activity } from "react";
import { describe, expect, it } from "vitest";
import { countLines } from "../_lib/test-helpers";
import { BuyButtonDemo } from "./buy-button";

const EFFECT_LOG = "Effect version log";
const HANDLER_LOG = "Handler version log";
const NOTICE = "Purchased: Field notebook";

async function buyInBothVersions(user: ReturnType<typeof userEvent.setup>) {
  for (const region of ["Notice shown by an effect", "Notice shown by the click handler"]) {
    await user.click(within(screen.getByRole("region", { name: region })).getByRole("button", { name: "Buy the notebook" }));
  }
}

describe("BuyButtonDemo", () => {
  it("shows one notice per click, and repeats only the effect's notice on a remount", async () => {
    const user = userEvent.setup();
    render(<BuyButtonDemo />);

    await buyInBothVersions(user);
    expect(countLines(EFFECT_LOG, NOTICE)).toBe(1);
    expect(countLines(HANDLER_LOG, NOTICE)).toBe(1);

    await user.click(screen.getByRole("button", { name: "Remount both products" }));
    expect(countLines(EFFECT_LOG, NOTICE)).toBe(2);
    expect(countLines(HANDLER_LOG, NOTICE)).toBe(1);
  });

  it("shows the effect's notice twice per remount under Strict Mode", async () => {
    const user = userEvent.setup();
    render(<BuyButtonDemo />, { reactStrictMode: true });

    await buyInBothVersions(user);
    await user.click(screen.getByRole("button", { name: "Remount both products" }));

    expect(countLines(EFFECT_LOG, NOTICE)).toBe(3);
    expect(countLines(HANDLER_LOG, NOTICE)).toBe(1);
  });

  it("shows the effect's notice again when Activity shows the page again", async () => {
    const user = userEvent.setup();
    const { rerender } = render(
      <Activity mode="visible">
        <BuyButtonDemo />
      </Activity>,
    );
    await buyInBothVersions(user);

    rerender(
      <Activity mode="hidden">
        <BuyButtonDemo />
      </Activity>,
    );
    rerender(
      <Activity mode="visible">
        <BuyButtonDemo />
      </Activity>,
    );

    expect(countLines(EFFECT_LOG, NOTICE)).toBe(2);
    expect(countLines(HANDLER_LOG, NOTICE)).toBe(1);
  });
});
