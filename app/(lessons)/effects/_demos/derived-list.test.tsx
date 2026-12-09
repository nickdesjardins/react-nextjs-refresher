import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { countLines } from "../_lib/test-helpers";
import { DerivedStateDemo } from "./derived-list";

function panel(name: string) {
  return within(screen.getByRole("region", { name }));
}

function commits(name: string) {
  return Number(panel(name).getByTestId("commit-count").textContent);
}

describe("DerivedStateDemo", () => {
  it("renders the effect copy once more per keystroke and logs its stale commits", async () => {
    const user = userEvent.setup();
    render(<DerivedStateDemo />);
    const effectBefore = commits("Copied into state by an effect");
    const derivedBefore = commits("Derived during render");
    // Before any typing, the effect copy has already rendered twice: its
    // effect ran after the first commit and stored a new array.
    expect(effectBefore).toBe(2);
    expect(derivedBefore).toBe(1);

    await user.type(screen.getByRole("textbox", { name: "Filter the hooks" }), "eff");

    // Three keystrokes: the derived list renders 3 times, the effect copy 6.
    expect(commits("Derived during render") - derivedBefore).toBe(3);
    expect(commits("Copied into state by an effect") - effectBefore).toBe(6);

    // "e" matches every hook (they all start with "use"), so only "ef" and
    // "eff" change the list, and only those commits were stale.
    expect(countLines("Stale commits", "Effect copy committed the previous list")).toBe(2);

    // Both end on the same four hooks.
    for (const name of ["Copied into state by an effect", "Derived during render"]) {
      expect(panel(name).getByText("4 matches")).toBeInTheDocument();
      expect(panel(name).getByText("useLayoutEffect")).toBeInTheDocument();
    }
  });
});
