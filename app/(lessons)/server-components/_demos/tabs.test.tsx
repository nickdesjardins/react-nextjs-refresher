import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { nextTabIndex, Tabs } from "./tabs";

const items = [
  { id: "readme", label: "Readme", panel: <p>Readme content</p> },
  { id: "changelog", label: "Changelog", panel: <p>Changelog content</p> },
  { id: "downloads", label: "Downloads", panel: <p>Downloads content</p> },
];

describe("Tabs", () => {
  it("opens the first panel and links each tab to its panel", () => {
    render(<Tabs label="Package tidepool" items={items} />);

    const readmeTab = screen.getByRole("tab", { name: "Readme" });
    const readmePanel = screen.getByRole("tabpanel", { name: "Readme" });
    expect(screen.getByRole("tablist", { name: "Package tidepool" })).toBeInTheDocument();
    expect(readmeTab).toHaveAttribute("aria-selected", "true");
    expect(readmeTab).toHaveAttribute("aria-controls", readmePanel.id);
    expect(readmePanel).toHaveTextContent("Readme content");

    // The other panels are rendered but hidden.
    expect(screen.queryByRole("tabpanel", { name: "Changelog" })).toBeNull();
    expect(screen.getByText("Changelog content")).not.toBeVisible();
  });

  it("switches panels on click and keeps the others mounted", async () => {
    const user = userEvent.setup();
    render(<Tabs label="Package tidepool" items={items} />);

    await user.click(screen.getByRole("tab", { name: "Downloads" }));

    expect(screen.getByRole("tab", { name: "Downloads" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tab", { name: "Readme" })).toHaveAttribute("aria-selected", "false");
    expect(screen.getByRole("tabpanel", { name: "Downloads" })).toHaveTextContent("Downloads content");
    expect(screen.getByText("Readme content")).not.toBeVisible();
  });

  it("moves the selection and focus with the arrow keys, Home and End", async () => {
    const user = userEvent.setup();
    render(<Tabs label="Package tidepool" items={items} />);

    await user.tab();
    expect(screen.getByRole("tab", { name: "Readme" })).toHaveFocus();

    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("tab", { name: "Changelog" })).toHaveFocus();
    expect(screen.getByRole("tab", { name: "Changelog" })).toHaveAttribute("aria-selected", "true");

    await user.keyboard("{End}");
    expect(screen.getByRole("tab", { name: "Downloads" })).toHaveFocus();

    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("tab", { name: "Readme" })).toHaveFocus();

    await user.keyboard("{ArrowLeft}");
    expect(screen.getByRole("tab", { name: "Downloads" })).toHaveFocus();

    await user.keyboard("{Home}");
    expect(screen.getByRole("tab", { name: "Readme" })).toHaveFocus();
    expect(screen.getByRole("tabpanel", { name: "Readme" })).toHaveTextContent("Readme content");
  });
});

describe("nextTabIndex", () => {
  it("returns null for keys the tabs don't handle", () => {
    expect(nextTabIndex("Enter", 1, 3)).toBeNull();
    expect(nextTabIndex("ArrowDown", 1, 3)).toBeNull();
  });
});
