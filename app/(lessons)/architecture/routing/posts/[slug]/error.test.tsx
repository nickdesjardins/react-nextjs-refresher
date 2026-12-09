import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import PostError from "./error";

describe("posts/[slug]/error.tsx", () => {
  it("shows the message and digest of a server error", () => {
    const error = Object.assign(new Error("The post was armed to fail."), { digest: "2810449366" });
    render(<PostError error={error} retry={vi.fn()} />);

    expect(screen.getByRole("heading", { level: 1, name: "This post failed to render" })).toBeInTheDocument();
    const alert = screen.getByRole("alert");
    expect(alert).toHaveTextContent("The post was armed to fail.");
    expect(alert).toHaveTextContent("digest: 2810449366");
  });

  it("narrows a thrown value that isn't an Error, and shows no digest", () => {
    render(<PostError error="plain string" retry={vi.fn()} />);
    const alert = screen.getByRole("alert");
    expect(alert).toHaveTextContent("plain string");
    expect(alert).not.toHaveTextContent("digest");
  });

  it("calls retry() when Try again is pressed", async () => {
    const retry = vi.fn();
    const user = userEvent.setup();
    render(<PostError error={new Error("Boom")} retry={retry} />);

    await user.click(screen.getByRole("button", { name: "Try again" }));

    expect(retry).toHaveBeenCalledTimes(1);
  });

  it("links back to the lesson", () => {
    render(<PostError error={new Error("Boom")} retry={vi.fn()} />);
    expect(screen.getByRole("link", { name: "Back to the loading and errors lesson" })).toHaveAttribute(
      "href",
      "/architecture/routing#loading-and-errors",
    );
  });
});
