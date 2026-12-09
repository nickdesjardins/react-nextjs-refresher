import { render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { resetVisits } from "../_lib/session-store";
import { SessionPanel, VisitRecorder } from "./session-panel";

const { location } = vi.hoisted(() => ({ location: { pathname: "/architecture/navigation" } }));

vi.mock("next/navigation", () => ({
  usePathname: () => location.pathname,
}));

function Page() {
  return (
    <>
      <VisitRecorder />
      <SessionPanel />
    </>
  );
}

describe("SessionPanel", () => {
  afterEach(() => {
    resetVisits();
    location.pathname = "/architecture/navigation";
  });

  it("lists every page shown in this document, from the module-level store", () => {
    const { rerender } = render(<Page />);
    location.pathname = "/architecture/navigation/playground/inbox";
    rerender(<Page />);

    const list = screen.getByRole("list", { name: "Pages shown in this document" });
    expect(within(list).getAllByRole("listitem").map((item) => item.textContent)).toEqual([
      "Navigation lessons",
      "Inbox tab",
    ]);
  });

  it("shows when the document loaded, read from performance.timeOrigin", () => {
    render(<SessionPanel />);
    expect(screen.getByRole("status", { name: "Document loaded at" }).textContent).toMatch(/^\d{2}:\d{2}:\d{2}$/);
  });
});
