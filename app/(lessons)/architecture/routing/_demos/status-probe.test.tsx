import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { ProbeTarget } from "../_lib/status";
import { StatusProbe } from "./status-probe";

const TARGETS: ProbeTarget[] = [
  { label: "A post that renders", href: "/architecture/routing/posts/folders-become-urls" },
  { label: "A slug with no post", href: "/architecture/routing/posts/no-such-post" },
  { label: "An address no route matches", href: "/architecture/routing/no-such-page" },
];

const NOINDEX = '<html><head><meta name="robots" content="noindex"/></head><body></body></html>';

/** A stand-in for fetch() that answers each address with a fixed status and body. */
function fakeFetch(responses: Record<string, { status: number; html: string } | "network error">) {
  return vi.fn(async (href: string, init?: RequestInit) => {
    void init;
    const response = responses[href];
    if (!response || response === "network error") throw new TypeError("Failed to fetch");
    return { status: response.status, text: async () => response.html };
  });
}

function rowFor(label: string) {
  return screen.getByRole("rowheader", { name: new RegExp(label) }).closest("tr")!;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("StatusProbe", () => {
  it("requests every address without the HTTP cache and reports status and robots tag", async () => {
    const fetchMock = fakeFetch({
      [TARGETS[0].href]: { status: 200, html: "<html><head></head><body>Post</body></html>" },
      [TARGETS[1].href]: { status: 200, html: NOINDEX },
      [TARGETS[2].href]: { status: 404, html: NOINDEX },
    });
    vi.stubGlobal("fetch", fetchMock);
    const user = userEvent.setup();
    render(<StatusProbe targets={TARGETS} />);
    expect(within(rowFor("A post that renders")).getAllByText("Not checked")).toHaveLength(2);

    await user.click(screen.getByRole("button", { name: "Check the HTTP status of each address" }));

    expect(
      await screen.findByText(
        "A post that renders: 200. A slug with no post: 200 with noindex. An address no route matches: 404 with noindex.",
      ),
    ).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(3);
    for (const target of TARGETS) {
      expect(fetchMock).toHaveBeenCalledWith(target.href, { cache: "no-store" });
    }

    const missing = within(rowFor("A slug with no post"));
    expect(missing.getByText("200")).toBeInTheDocument();
    expect(missing.getByText("noindex")).toBeInTheDocument();
    const unmatched = within(rowFor("An address no route matches"));
    expect(unmatched.getByText("404")).toBeInTheDocument();
    expect(within(rowFor("A post that renders")).getByText("none")).toBeInTheDocument();
  });

  it("marks an address whose request fails", async () => {
    vi.stubGlobal(
      "fetch",
      fakeFetch({
        [TARGETS[0].href]: { status: 200, html: "<html></html>" },
        [TARGETS[1].href]: "network error",
        [TARGETS[2].href]: { status: 404, html: NOINDEX },
      }),
    );
    const user = userEvent.setup();
    render(<StatusProbe targets={TARGETS} />);

    await user.click(screen.getByRole("button", { name: "Check the HTTP status of each address" }));

    expect(await screen.findByText(/A slug with no post: the request failed\./)).toBeInTheDocument();
    expect(within(rowFor("A slug with no post")).getByText("Failed")).toBeInTheDocument();
  });
});
