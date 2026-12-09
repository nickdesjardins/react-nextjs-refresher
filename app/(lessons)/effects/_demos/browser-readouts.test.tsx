import { act, render, screen, within } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { BrowserReadouts } from "./browser-readouts";

function rowFor(name: RegExp) {
  return screen.getByRole("row", { name });
}

function rendersOf(name: RegExp) {
  return within(rowFor(name)).getByTestId("commit-count");
}

/** jsdom has no matchMedia. Only the listed queries match. */
function stubMatchMedia(matchingQueries: string[] = []) {
  vi.stubGlobal(
    "matchMedia",
    vi.fn((query: string) => ({
      matches: matchingQueries.includes(query),
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })),
  );
}

describe("BrowserReadouts", () => {
  beforeEach(() => {
    stubMatchMedia();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("shows live browser values and re-renders only the row whose store changed", () => {
    const onLine = vi.spyOn(navigator, "onLine", "get").mockReturnValue(true);
    vi.stubGlobal("innerWidth", 1280);
    vi.stubGlobal("innerHeight", 720);
    render(<BrowserReadouts />);

    expect(within(rowFor(/window size/i)).getByText("1280 × 720")).toBeInTheDocument();
    expect(within(rowFor(/network status/i)).getAllByText("online")).toHaveLength(2);
    const networkRenders = rendersOf(/network status/i);
    const sizeRenders = rendersOf(/window size/i);
    expect(networkRenders).toHaveTextContent("1");

    onLine.mockReturnValue(false);
    act(() => {
      window.dispatchEvent(new Event("offline"));
    });

    expect(within(rowFor(/network status/i)).getByText("offline")).toBeInTheDocument();
    expect(networkRenders).toHaveTextContent("2");
    // The size store didn't change, so its row didn't render again.
    expect(sizeRenders).toHaveTextContent("1");
  });

  // The page's "after a reload" key point: hydration renders the server
  // snapshot, then React renders again only the rows whose live value differs.
  it.each([
    { strictMode: false, label: "without Strict Mode" },
    { strictMode: true, label: "in Strict Mode" },
  ])("after hydration, renders again only the rows that differ from the server snapshot ($label)", ({ strictMode }) => {
    vi.spyOn(navigator, "onLine", "get").mockReturnValue(true); // same as the server snapshot
    stubMatchMedia(["(prefers-color-scheme: dark)"]); // differs; reduced motion stays the same
    vi.stubGlobal("innerWidth", 1280); // the server snapshot is null, so the size always differs
    vi.stubGlobal("innerHeight", 720);

    // The HTML the server sends: every row shows its server snapshot.
    const container = document.createElement("div");
    container.innerHTML = renderToString(<BrowserReadouts />);
    document.body.appendChild(container);
    expect(within(rowFor(/window size/i)).getAllByText("unknown")).toHaveLength(2);

    const recoverableErrors: unknown[] = [];
    render(<BrowserReadouts />, {
      container,
      hydrate: true,
      reactStrictMode: strictMode,
      onRecoverableError: (error) => recoverableErrors.push(error),
    });

    // No mismatch, so React hydrated the HTML instead of rendering it again from scratch.
    expect(recoverableErrors).toEqual([]);
    expect(within(rowFor(/window size/i)).getByText("1280 × 720")).toBeInTheDocument();
    expect(within(rowFor(/dark colors/i)).getAllByText("no")).toHaveLength(1);
    expect(rendersOf(/network status/i)).toHaveTextContent("1");
    expect(rendersOf(/reduced motion/i)).toHaveTextContent("1");
    expect(rendersOf(/dark colors/i)).toHaveTextContent("2");
    expect(rendersOf(/window size/i)).toHaveTextContent("2");
  });
});
