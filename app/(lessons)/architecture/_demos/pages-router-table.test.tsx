import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { withLessonLinks } from "../_lib/lesson-links";
import { PAGES_ROUTER_MAP } from "../_lib/pages-router-map";
import { PagesRouterTable } from "./pages-router-table";

const ROWS = withLessonLinks(PAGES_ROUTER_MAP);

describe("PagesRouterTable", () => {
  it("lists every mapping with links named after their lessons", () => {
    render(<PagesRouterTable rows={ROWS} />);
    expect(screen.getByText(`Showing ${ROWS.length} of ${ROWS.length} mappings.`)).toBeInTheDocument();
    for (const link of screen.getAllByRole("link", { name: "The special files and how they nest" })) {
      expect(link).toHaveAttribute("href", "/architecture#special-files");
    }
  });

  it("filters both columns as you type", async () => {
    const user = userEvent.setup();
    render(<PagesRouterTable rows={ROWS} />);

    await user.type(screen.getByRole("searchbox", { name: "Filter by name" }), "getStaticPaths");

    expect(screen.getByRole("cell", { name: "getStaticPaths" })).toBeInTheDocument();
    expect(screen.queryByRole("cell", { name: "next/router" })).not.toBeInTheDocument();
  });

  it("narrows to a topic and says when nothing matches", async () => {
    const user = userEvent.setup();
    render(<PagesRouterTable rows={ROWS} />);

    await user.selectOptions(screen.getByRole("combobox", { name: "Topic" }), "navigation");
    expect(screen.getByRole("cell", { name: "next/router" })).toBeInTheDocument();
    expect(screen.queryByRole("cell", { name: "getStaticProps" })).not.toBeInTheDocument();

    await user.type(screen.getByRole("searchbox", { name: "Filter by name" }), "getStaticProps");
    expect(screen.getByText("No mapping matches “getStaticProps” in Navigation.")).toBeInTheDocument();
  });
});
