import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { RouterHooksReadout } from "./router-hooks-readout";

const { push, url } = vi.hoisted(() => ({ push: vi.fn(), url: { search: "ref=readout" } }));

vi.mock("next/navigation", () => ({
  usePathname: () => "/architecture/navigation/playground/messages/2",
  useSearchParams: () => new URLSearchParams(url.search),
  useParams: () => ({ id: "2" }),
  useSelectedLayoutSegment: () => "messages",
  useSelectedLayoutSegments: () => ["messages", "2"],
  useRouter: () => ({ push }),
}));

const MESSAGE_PATH = "/architecture/navigation/playground/messages/2";

describe("RouterHooksReadout", () => {
  afterEach(() => {
    push.mockClear();
    url.search = "ref=readout";
  });

  it("shows what each hook returns", () => {
    render(<RouterHooksReadout />);

    expect(screen.getByRole("status", { name: "usePathname()" })).toHaveTextContent(`"${MESSAGE_PATH}"`);
    expect(screen.getByRole("status", { name: "useSearchParams().toString()" })).toHaveTextContent('"ref=readout"');
    expect(screen.getByRole("status", { name: "useParams()" })).toHaveTextContent('{"id":"2"}');
    expect(screen.getByRole("status", { name: "useSelectedLayoutSegment()" })).toHaveTextContent('"messages"');
    expect(screen.getByRole("status", { name: "useSelectedLayoutSegments()" })).toHaveTextContent('["messages","2"]');
  });

  it("adds or removes ?ref by copying the read-only params and pushing the result", async () => {
    const user = userEvent.setup();
    const { unmount } = render(<RouterHooksReadout />);
    await user.click(screen.getByRole("button", { name: "Remove ?ref from the URL" }));
    expect(push).toHaveBeenLastCalledWith(MESSAGE_PATH, { scroll: false });
    unmount();

    url.search = "page=1";
    render(<RouterHooksReadout />);
    await user.click(screen.getByRole("button", { name: "Add ?ref=readout to the URL" }));
    expect(push).toHaveBeenLastCalledWith(`${MESSAGE_PATH}?page=1&ref=readout`, { scroll: false });
  });
});
