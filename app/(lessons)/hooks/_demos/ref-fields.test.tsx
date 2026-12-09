import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { RefFieldsDemo } from "./ref-fields";

describe("RefFieldsDemo", () => {
  it("focuses a field through a ref prop, and clears one through an imperative handle", async () => {
    const user = userEvent.setup();
    render(<RefFieldsDemo />);
    const name = screen.getByRole("textbox", { name: "Name" });
    const search = screen.getByRole("searchbox", { name: "Search" });

    await user.click(screen.getByRole("button", { name: "Focus the name field" }));
    expect(name).toHaveFocus();

    await user.click(screen.getByRole("button", { name: "Clear and focus the search field" }));
    expect(search).toHaveValue("");
    expect(search).toHaveFocus();
  });

  it("shows that one ref holds the DOM node and the other only the handle", async () => {
    const user = userEvent.setup();
    render(<RefFieldsDemo />);

    await user.click(screen.getByRole("button", { name: "Log what each ref holds" }));
    const log = screen.getByRole("log", { name: "What the refs hold" });
    expect(log).toHaveTextContent("nameRef.current is an <input> element");
    expect(log).toHaveTextContent("searchRef.current is { focus, clear }");
  });
});
