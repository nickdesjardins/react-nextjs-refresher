import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { RefCountDemo } from "./ref-count";

describe("RefCountDemo", () => {
  it("counts in the ref without rendering, and renders once when you read it", async () => {
    const user = userEvent.setup();
    render(<RefCountDemo />);
    const renders = screen.getByTestId("commit-count");
    expect(renders).toHaveTextContent("1");

    const countWithRef = screen.getByRole("button", { name: "Count with a ref" });
    await user.click(countWithRef);
    await user.click(countWithRef);
    await user.click(countWithRef);
    expect(renders).toHaveTextContent("1");
    expect(screen.getByRole("status", { name: "Ref value when last read" })).toHaveTextContent("not read yet");

    await user.click(screen.getByRole("button", { name: "Read the ref" }));
    expect(screen.getByRole("status", { name: "Ref value when last read" })).toHaveTextContent("3");
    expect(renders).toHaveTextContent("2");
  });

  it("renders on every click when the count lives in state", async () => {
    const user = userEvent.setup();
    render(<RefCountDemo />);

    await user.click(screen.getByRole("button", { name: "Count with state" }));
    await user.click(screen.getByRole("button", { name: "Count with state" }));
    expect(screen.getByRole("status", { name: "State count" })).toHaveTextContent("2");
    expect(screen.getByTestId("commit-count")).toHaveTextContent("3");
  });
});
