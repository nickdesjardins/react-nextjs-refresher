import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { MemoLab } from "./memo-lab";

/** The list's own render counter (the parent has one too, hence `within`). */
function listRenders(): number {
  const list = screen.getByRole("region", { name: "Product list" });
  return Number(within(list).getByTestId("commit-count").textContent);
}

function filterRuns(): number {
  return Number(screen.getByRole("status", { name: "filter runs" }).textContent);
}

describe("MemoLab", () => {
  it("only skips the list's render when memo, useCallback and useMemo are all on", async () => {
    const user = userEvent.setup();
    render(<MemoLab />);
    const note = screen.getByRole("textbox", { name: "Note" });

    // All off: every keystroke in the note re-renders the list.
    await user.type(note, "ab");
    expect(listRenders()).toBe(3);

    // memo alone: the list still re-renders, because both props are new objects.
    await user.click(screen.getByRole("switch", { name: "Wrap the list in memo" }));
    let before = listRenders();
    await user.type(note, "c");
    expect(listRenders()).toBe(before + 1);

    // memo + useCallback: the array is still new on every render.
    await user.click(screen.getByRole("switch", { name: "Stabilize the callback with useCallback" }));
    before = listRenders();
    await user.type(note, "d");
    expect(listRenders()).toBe(before + 1);

    // All three: typing in the note no longer touches the list...
    await user.click(screen.getByRole("switch", { name: "Memoize the filtered list with useMemo" }));
    before = listRenders();
    await user.type(note, "efg");
    expect(listRenders()).toBe(before);

    // ...but a real prop change still gets through.
    await user.click(screen.getByRole("button", { name: "Star Amber lamp" }));
    expect(listRenders()).toBe(before + 1);
    expect(screen.getByRole("button", { name: "Star Amber lamp" })).toHaveAttribute("aria-pressed", "true");
  });

  it("stops re-running the filter with useMemo, even while the list still re-renders", async () => {
    const user = userEvent.setup();
    render(<MemoLab />);
    const note = screen.getByRole("textbox", { name: "Note" });
    expect(filterRuns()).toBe(1);

    await user.type(note, "ab");
    expect(filterRuns()).toBe(3);

    await user.click(screen.getByRole("switch", { name: "Memoize the filtered list with useMemo" }));
    const runs = filterRuns();
    const renders = listRenders();
    await user.type(note, "cd");
    expect(filterRuns()).toBe(runs);
    // Without memo, the list re-renders anyway: useMemo saved the work, not the render.
    expect(listRenders()).toBe(renders + 2);
  });
});
