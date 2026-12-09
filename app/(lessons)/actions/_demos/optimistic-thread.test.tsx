import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { sendMessage } from "../_lib/actions";
import type { Message, SendMessageResult } from "../_lib/message-types";
import { OptimisticThread } from "./optimistic-thread";

vi.mock("../_lib/actions", () => ({ sendMessage: vi.fn() }));

afterEach(() => {
  vi.resetAllMocks();
});

const saved: Message[] = [{ id: "m-1", author: "Lin", text: "Is the demo live?" }];

describe("OptimisticThread", () => {
  it("shows the message as sending at once, then the saved copy without a duplicate", async () => {
    const result = Promise.withResolvers<SendMessageResult>();
    vi.mocked(sendMessage).mockReturnValue(result.promise);
    const user = userEvent.setup();
    const { rerender } = render(<OptimisticThread messages={saved} />);

    await user.type(screen.getByRole("textbox", { name: "Message" }), "Yes, try it");
    await user.click(screen.getByRole("button", { name: "Send message" }));

    const thread = screen.getByRole("log", { name: "Message thread" });
    expect(await within(thread).findByText("Yes, try it")).toBeInTheDocument();
    expect(within(thread).getByText("Sending")).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "Message" })).toHaveValue("");

    // The server stores the message under the id the browser created, and the
    // fresh list arrives while the Action is still pending.
    const [{ id }] = vi.mocked(sendMessage).mock.calls[0];
    rerender(<OptimisticThread messages={[...saved, { id, author: "You", text: "Yes, try it" }]} />);
    await act(async () => {
      result.resolve({ ok: true });
    });

    expect(within(thread).getAllByText("Yes, try it")).toHaveLength(1);
    expect(within(thread).queryByText("Sending")).not.toBeInTheDocument();
  });

  it("rolls the message back and shows the server's error when the send fails", async () => {
    const result = Promise.withResolvers<SendMessageResult>();
    vi.mocked(sendMessage).mockReturnValue(result.promise);
    const user = userEvent.setup();
    render(<OptimisticThread messages={saved} />);

    await user.click(screen.getByRole("switch", { name: "Make the next send fail" }));
    await user.type(screen.getByRole("textbox", { name: "Message" }), "Doomed");
    await user.click(screen.getByRole("button", { name: "Send message" }));

    const thread = screen.getByRole("log", { name: "Message thread" });
    expect(await within(thread).findByText("Doomed")).toBeInTheDocument();
    expect(sendMessage).toHaveBeenCalledWith({ id: expect.any(String), text: "Doomed", failOnPurpose: true });

    await act(async () => {
      result.resolve({ ok: false, error: "The server rejected “Doomed”, as the switch asked." });
    });

    expect(within(thread).queryByText("Doomed")).not.toBeInTheDocument();
    expect(screen.getByText("The server rejected “Doomed”, as the switch asked.")).toBeInTheDocument();
  });

  it("checks the text in the browser before calling the server", async () => {
    const user = userEvent.setup();
    render(<OptimisticThread messages={saved} />);

    // Spaces pass the required attribute, but the action trims them away.
    await user.type(screen.getByRole("textbox", { name: "Message" }), "   ");
    await user.click(screen.getByRole("button", { name: "Send message" }));

    expect(await screen.findByText("Write a message first.")).toBeInTheDocument();
    expect(sendMessage).not.toHaveBeenCalled();
  });
});
