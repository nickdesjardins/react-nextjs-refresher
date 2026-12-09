import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { FilterControls } from "./filter-controls";

const { replace } = vi.hoisted(() => ({ replace: vi.fn() }));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace }),
}));

const SEARCH_BOX = { name: "Filter the navigation APIs" };

describe("FilterControls", () => {
  beforeEach(() => {
    // Another demo on the page owns ?step=; the filter must keep it.
    window.history.replaceState(null, "", "/architecture/navigation?step=2");
  });

  afterEach(() => {
    replace.mockClear();
    window.history.replaceState(null, "", "/");
  });

  it("writes the typed query to the URL with replace, keeping other keys", async () => {
    const user = userEvent.setup();
    render(<FilterControls q="" sort="name" />);

    await user.type(screen.getByRole("searchbox", SEARCH_BOX), "l");

    expect(replace).toHaveBeenCalledWith("/architecture/navigation?step=2&q=l", { scroll: false });
  });

  it("shows the values from the server render, so the URL decides what the controls say", () => {
    const { rerender } = render(<FilterControls q="" sort="name" />);

    // What the next server render sends after a reload, a shared link or Back.
    rerender(<FilterControls q="link" sort="import" />);

    expect(screen.getByRole("searchbox", SEARCH_BOX)).toHaveValue("link");
    expect(screen.getByRole("button", { name: "Import path" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "Name" })).toHaveAttribute("aria-pressed", "false");
  });

  it("changes the sort and clears the filter through the URL", async () => {
    window.history.replaceState(null, "", "/architecture/navigation?q=link");
    const user = userEvent.setup();
    render(<FilterControls q="link" sort="name" />);

    await user.click(screen.getByRole("button", { name: "Import path" }));
    expect(replace).toHaveBeenLastCalledWith("/architecture/navigation?q=link&sort=import", { scroll: false });

    await user.click(screen.getByRole("button", { name: "Clear the filter" }));
    expect(replace).toHaveBeenLastCalledWith("/architecture/navigation", { scroll: false });
  });
});
