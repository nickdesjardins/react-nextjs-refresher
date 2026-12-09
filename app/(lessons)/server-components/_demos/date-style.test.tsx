import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { RELEASES } from "../_lib/fixtures";
import { DateStyleProvider, ReleaseCardWithUse, ReleaseCardWithUseContext } from "./date-style";

const release = RELEASES[0];

function renderDemo() {
  render(
    <DateStyleProvider>
      <ReleaseCardWithUse release={release} />
      <ReleaseCardWithUseContext release={release} />
    </DateStyleProvider>,
  );
  return {
    useCard: screen.getByRole("article", { name: "Card that reads the context with use()" }),
    useContextCard: screen.getByRole("article", { name: "Card that reads the context with useContext" }),
  };
}

/** The card's CommitCounter: how many times the card has rendered. */
const renders = (card: HTMLElement) => within(card).getByTestId("commit-count").textContent;

describe("reading context with use() after an early return", () => {
  it("leaves the use() card alone while it doesn't read the context", async () => {
    const user = userEvent.setup();
    const { useCard, useContextCard } = renderDemo();
    expect(renders(useCard)).toBe("1");
    expect(renders(useContextCard)).toBe("1");

    await user.click(screen.getByRole("button", { name: "Long" }));

    expect(screen.getByRole("button", { name: "Long" })).toHaveAttribute("aria-pressed", "true");
    expect(renders(useCard)).toBe("1");
    expect(renders(useContextCard)).toBe("2");
  });

  it("re-renders both cards with the new format once both read the context", async () => {
    const user = userEvent.setup();
    const { useCard, useContextCard } = renderDemo();

    await user.click(within(useCard).getByRole("switch", { name: "Show details" }));
    await user.click(within(useContextCard).getByRole("switch", { name: "Show details" }));
    expect(renders(useCard)).toBe("2");
    expect(renders(useContextCard)).toBe("2");
    expect(within(useCard).getByText("Nov 18, 2026")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Long" }));

    expect(renders(useCard)).toBe("3");
    expect(renders(useContextCard)).toBe("3");
    expect(within(useCard).getByText("November 18, 2026")).toBeInTheDocument();
    expect(within(useContextCard).getByText("November 18, 2026")).toBeInTheDocument();
  });
});
