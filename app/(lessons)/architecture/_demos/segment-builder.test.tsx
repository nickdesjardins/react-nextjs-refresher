import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { SegmentBuilder } from "./segment-builder";

function hierarchyFiles() {
  const hierarchy = screen.getByRole("list", { name: "Component hierarchy" });
  return within(hierarchy)
    .getAllByRole("code")
    .map((element) => element.textContent);
}

describe("SegmentBuilder", () => {
  it("nests the enabled files in the documented order", async () => {
    const user = userEvent.setup();
    render(<SegmentBuilder />);
    expect(hierarchyFiles()).toEqual(["Parent segments", "layout.tsx", "error.tsx", "loading.tsx", "page.tsx"]);

    await user.click(screen.getByRole("switch", { name: "template.tsx" }));
    expect(hierarchyFiles()).toEqual([
      "Parent segments",
      "layout.tsx",
      "template.tsx",
      "error.tsx",
      "loading.tsx",
      "page.tsx",
    ]);
  });

  it("sends a page error to the parent segment once error.tsx is gone", async () => {
    const user = userEvent.setup();
    render(<SegmentBuilder />);
    const outcome = screen.getByRole("status", { name: "Who handles it" });

    await user.click(screen.getByRole("radio", { name: "page.tsx throws an error" }));
    expect(outcome).toHaveTextContent("error.tsx replaces everything inside its boundary");

    await user.click(screen.getByRole("switch", { name: "error.tsx" }));
    expect(outcome).toHaveTextContent("bubbles up to the nearest error.tsx in a parent segment");
  });

  it("never lets the segment's own error.tsx catch its layout", async () => {
    const user = userEvent.setup();
    render(<SegmentBuilder />);

    await user.click(screen.getByRole("radio", { name: "layout.tsx throws an error" }));

    expect(screen.getByRole("status", { name: "Who handles it" })).toHaveTextContent(
      "can’t catch the layout’s own errors",
    );
  });

  it("drops every wrapper for a route handler", async () => {
    const user = userEvent.setup();
    render(<SegmentBuilder />);

    await user.click(screen.getByRole("radio", { name: "route.ts, an HTTP handler" }));

    // Not even the parent segments' layouts wrap a route handler.
    expect(hierarchyFiles()).toEqual(["route.ts"]);
    expect(screen.getByRole("radio", { name: "page.tsx throws an error" })).toBeDisabled();
  });
});
