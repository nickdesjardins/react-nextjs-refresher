import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { AppTreeExplorer } from "./app-tree-explorer";

describe("AppTreeExplorer", () => {
  it("starts on this page and shows the URL it serves", () => {
    render(<AppTreeExplorer />);
    expect(screen.getByRole("button", { name: "app/(lessons)/architecture/page.tsx" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(screen.getByRole("status", { name: "URL of the selection" })).toHaveTextContent("Served at /architecture");
  });

  it("shows a page's URL and the layouts that wrap it", async () => {
    const user = userEvent.setup();
    render(<AppTreeExplorer />);

    await user.click(screen.getByRole("button", { name: "app/(lessons)/hooks/page.tsx" }));

    expect(screen.getByRole("status", { name: "URL of the selection" })).toHaveTextContent("Served at /hooks");
    const chain = within(screen.getByRole("list", { name: "Layout chain" }));
    expect(chain.getAllByRole("listitem").map((item) => item.textContent)).toEqual([
      "app/layout.tsx",
      "app/(lessons)/layout.tsx",
      "page.tsx (the selection)",
    ]);
  });

  it("explains why a folder without a page has no URL", async () => {
    const user = userEvent.setup();
    render(<AppTreeExplorer />);

    await user.click(screen.getByRole("button", { name: "app/(lessons)/architecture/routing/posts/" }));

    expect(screen.getByText(/nothing is served there until it holds a page\.tsx/)).toBeInTheDocument();
  });

  it("lists every page's URL when the switch is on", async () => {
    const user = userEvent.setup();
    render(<AppTreeExplorer />);
    expect(screen.queryByText("/effects")).not.toBeInTheDocument();

    await user.click(screen.getByRole("switch", { name: "Show the URL next to each page" }));

    expect(screen.getByText("/effects")).toBeInTheDocument();
    expect(screen.getByText("/architecture/routing/posts/[slug]")).toBeInTheDocument();
  });
});
