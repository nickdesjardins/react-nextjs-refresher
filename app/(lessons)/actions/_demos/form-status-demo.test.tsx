import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { postComment } from "../_lib/actions";
import { FormStatusDemo } from "./form-status-demo";

vi.mock("../_lib/actions", () => ({ postComment: vi.fn(), subscribeToDigest: vi.fn() }));

afterEach(() => {
  vi.resetAllMocks();
});

describe("FormStatusDemo", () => {
  it("shows pending only inside the form that is submitting, then logs the server's answer", async () => {
    const answer = Promise.withResolvers<{ ok: boolean; message: string }>();
    vi.mocked(postComment).mockReturnValue(answer.promise);
    const user = userEvent.setup();
    render(<FormStatusDemo />);

    await user.type(screen.getByRole("textbox", { name: "Comment" }), "Hello there");
    await user.click(screen.getByRole("button", { name: "Post comment" }));

    expect(await screen.findByRole("button", { name: "Posting…" })).toBeDisabled();
    expect(screen.getByText("Sending “Hello there”")).toBeInTheDocument();
    // The other form, and the component that renders both forms, stay idle.
    expect(screen.getByRole("button", { name: "Subscribe" })).toBeEnabled();
    expect(screen.getByText("pending: false")).toBeInTheDocument();

    await act(async () => {
      answer.resolve({ ok: true, message: "The server received the comment “Hello there”." });
    });

    expect(screen.getByRole("log", { name: "What the server answered" })).toHaveTextContent(
      "The server received the comment “Hello there”.",
    );
    expect(screen.getByRole("button", { name: "Post comment" })).toBeEnabled();
    expect(screen.queryByText("Sending “Hello there”")).not.toBeInTheDocument();
  });
});
