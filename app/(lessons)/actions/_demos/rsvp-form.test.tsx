import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { submitRsvp } from "../_lib/actions";
import {
  emptyRsvpValues,
  hasErrors,
  initialRsvpState,
  readRsvpForm,
  validateRsvp,
  type RsvpState,
} from "../_lib/rsvp-types";
import { RsvpForm } from "./rsvp-form";

vi.mock("../_lib/actions", () => ({ submitRsvp: vi.fn() }));

afterEach(() => {
  vi.resetAllMocks();
});

describe("RsvpForm", () => {
  it("marks the invalid fields with the server's messages and puts the trimmed values back", async () => {
    // Same validation as the real action, without the store and the delay.
    vi.mocked(submitRsvp).mockImplementation(async (_previous, formData) => {
      const values = readRsvpForm(formData);
      const errors = validateRsvp(values);
      return hasErrors(errors)
        ? { status: "invalid", values, errors, message: "Fix the marked fields and send again." }
        : { status: "saved", values: emptyRsvpValues, errors: {}, message: "Saved." };
    });
    const user = userEvent.setup();
    render(<RsvpForm />);

    await user.type(screen.getByRole("textbox", { name: "Name" }), "  L  ");
    await user.type(screen.getByRole("textbox", { name: "Email" }), "not-an-email");
    const seats = screen.getByRole("spinbutton", { name: "Seats" });
    await user.clear(seats);
    await user.type(seats, "9");
    await user.click(screen.getByRole("button", { name: "Send reply" }));

    expect(await screen.findByText("Fix the marked fields and send again.")).toBeInTheDocument();
    // React reset the form after the action, and defaultValue put back what the
    // server echoed: the trimmed name, not the spaces you typed.
    const name = screen.getByRole("textbox", { name: "Name" });
    expect(name).toHaveValue("L");
    expect(name).toHaveAttribute("aria-invalid", "true");
    expect(name).toHaveAccessibleDescription("Enter a made-up name, at least 2 characters.");
    expect(screen.getByRole("textbox", { name: "Email" })).toHaveValue("not-an-email");
    expect(seats).toHaveValue(9);
    expect(seats).toHaveAccessibleDescription("Choose a whole number of seats from 1 to 6.");
  });

  it("shows a pending label while the action runs, then thanks you and clears the form", async () => {
    const reply = Promise.withResolvers<RsvpState>();
    vi.mocked(submitRsvp).mockReturnValue(reply.promise);
    const user = userEvent.setup();
    render(<RsvpForm />);

    await user.type(screen.getByRole("textbox", { name: "Name" }), "Lin Park");
    await user.type(screen.getByRole("textbox", { name: "Email" }), "lin@example.com");
    await user.click(screen.getByRole("button", { name: "Send reply" }));

    expect(await screen.findByRole("button", { name: "Sending your reply…" })).toBeDisabled();
    const [previous, formData] = vi.mocked(submitRsvp).mock.calls[0];
    expect(previous).toBe(initialRsvpState);
    expect(Object.fromEntries(formData)).toEqual({ name: "Lin Park", email: "lin@example.com", seats: "1" });

    await act(async () => {
      reply.resolve({
        status: "saved",
        values: emptyRsvpValues,
        errors: {},
        message: "Thanks, Lin Park. One seat is saved for you.",
      });
    });

    expect(screen.getByRole("status")).toHaveTextContent("Thanks, Lin Park. One seat is saved for you.");
    expect(screen.getByRole("textbox", { name: "Name" })).toHaveValue("");
    expect(screen.getByRole("button", { name: "Send reply" })).toBeEnabled();
  });

  it("asks for a made-up name and email, and turns off autocomplete on both", () => {
    render(<RsvpForm />);

    const name = screen.getByRole("textbox", { name: "Name" });
    expect(name).toHaveAttribute("autocomplete", "off");
    expect(name).toHaveAccessibleDescription("At least 2 characters. Other visitors can see it, so make one up.");
    const email = screen.getByRole("textbox", { name: "Email" });
    expect(email).toHaveAttribute("autocomplete", "off");
    expect(email).toHaveAccessibleDescription("ada@example.com has already replied: try it. Use a made-up address.");
  });
});
