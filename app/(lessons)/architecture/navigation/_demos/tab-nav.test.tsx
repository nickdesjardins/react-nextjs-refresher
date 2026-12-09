import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { MouseEvent, ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PlaygroundEventLog, PlaygroundLogProvider } from "./playground-log";
import { TabNav } from "./tab-nav";

const { navigateEvent } = vi.hoisted(() => ({ navigateEvent: { preventDefault: vi.fn() } }));

vi.mock("next/navigation", () => ({
  useSelectedLayoutSegment: () => "inbox",
}));

type LinkMockProps = {
  href: string;
  children: ReactNode;
  onNavigate?: (event: { preventDefault: () => void }) => void;
  className?: string;
  "aria-current"?: "page";
};

// Under Vitest, next/link has no App Router to talk to and never calls
// onNavigate. This stand-in calls it on click, as a client navigation would.
vi.mock("next/link", () => ({
  default: ({ href, children, onNavigate, ...rest }: LinkMockProps) => (
    <a
      href={href}
      {...rest}
      onClick={(event: MouseEvent) => {
        event.preventDefault();
        onNavigate?.(navigateEvent);
      }}
    >
      {children}
    </a>
  ),
  useLinkStatus: () => ({ pending: false }),
}));

function renderTabs() {
  return render(
    <PlaygroundLogProvider>
      <TabNav />
      <PlaygroundEventLog />
    </PlaygroundLogProvider>,
  );
}

describe("TabNav", () => {
  afterEach(() => {
    navigateEvent.preventDefault.mockClear();
  });

  it("marks the tab for the selected layout segment as the current page", () => {
    renderTabs();

    expect(screen.getByRole("link", { name: "Inbox" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "Overview" })).not.toHaveAttribute("aria-current");
    expect(screen.getByRole("link", { name: "Drafts" })).not.toHaveAttribute("aria-current");
  });

  it("logs each navigation from onNavigate, and cancels it while the switch is on", async () => {
    const user = userEvent.setup();
    renderTabs();
    const log = screen.getByRole("log", { name: "Playground event log" });

    await user.click(screen.getByRole("link", { name: "Drafts" }));
    expect(log).toHaveTextContent("onNavigate: navigating to Drafts");
    expect(navigateEvent.preventDefault).not.toHaveBeenCalled();

    await user.click(screen.getByRole("switch", { name: "Cancel navigations from these tabs in onNavigate" }));
    await user.click(screen.getByRole("link", { name: "Archive" }));
    expect(log).toHaveTextContent("onNavigate canceled the navigation to Archive");
    expect(navigateEvent.preventDefault).toHaveBeenCalledTimes(1);
  });
});
