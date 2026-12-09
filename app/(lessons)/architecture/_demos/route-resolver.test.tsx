import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { RouteResolver } from "./route-resolver";

describe("RouteResolver", () => {
  it("starts on a file in a private folder and says it has no URL", () => {
    render(<RouteResolver />);
    expect(screen.getByRole("status", { name: "Where it is served" })).toHaveTextContent(
      "No URL: inside a private folder",
    );
    expect(screen.getByRole("rowheader", { name: "_lessons" })).toBeInTheDocument();
  });

  it("resolves a typed path as you type", async () => {
    const user = userEvent.setup();
    render(<RouteResolver />);
    const input = screen.getByRole("textbox", { name: "Path under app/" });

    await user.clear(input);
    // paste, not type: user-event reads "[" and "{" in typed text as key names.
    await user.paste("app/(lessons)/hooks/page.tsx");

    expect(screen.getByRole("status", { name: "Where it is served" })).toHaveTextContent("Served at /hooks");
    expect(screen.getByText("(lessons) is left out of the URL.")).toBeInTheDocument();
  });

  it("fills the input from an example and explains an intercepting route", async () => {
    const user = userEvent.setup();
    render(<RouteResolver />);

    await user.selectOptions(screen.getByRole("combobox", { name: "Or pick an example" }), "app/feed/(..)photo/[id]/page.tsx");

    expect(screen.getByRole("textbox", { name: "Path under app/" })).toHaveValue("app/feed/(..)photo/[id]/page.tsx");
    expect(screen.getByRole("status", { name: "Where it is served" })).toHaveTextContent("Intercepts /photo/[id]");
  });
});
