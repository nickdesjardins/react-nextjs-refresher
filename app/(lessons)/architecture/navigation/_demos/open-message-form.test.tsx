import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { OpenMessageState } from "../_lib/open-message-types";
import { OpenMessageForm } from "./open-message-form";

// The real action calls redirect() on the server; the form only needs its
// returned state. This stand-in answers like the action does for a bad id.
vi.mock("../_lib/actions", () => ({
  openMessage: vi.fn(
    async (_previous: OpenMessageState, formData: FormData): Promise<OpenMessageState> => ({
      error: `There’s no message “${String(formData.get("id"))}”. Type 1, 2 or 3.`,
      value: String(formData.get("id")),
    }),
  ),
}));

describe("OpenMessageForm", () => {
  it("shows the action's error under the field and keeps what was typed", async () => {
    const user = userEvent.setup();
    render(<OpenMessageForm />);
    const field = screen.getByRole("textbox", { name: "Message number" });

    await user.type(field, "7");
    await user.click(screen.getByRole("button", { name: "Open the message" }));

    expect(await screen.findByText("There’s no message “7”. Type 1, 2 or 3.")).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "Message number" })).toHaveValue("7");
    expect(screen.getByRole("textbox", { name: "Message number" })).toHaveAttribute("aria-invalid", "true");
  });
});
