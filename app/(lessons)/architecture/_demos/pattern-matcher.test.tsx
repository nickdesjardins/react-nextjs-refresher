import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { PatternMatcher } from "./pattern-matcher";

describe("PatternMatcher", () => {
  it("shows the params of the first example", () => {
    render(<PatternMatcher />);
    expect(screen.getByRole("status", { name: "Match result" })).toHaveTextContent("Matches");
    expect(screen.getByText('{ slug: "hello-world" }')).toBeInTheDocument();
    expect(screen.getByText("Promise<{ slug: string }>")).toBeInTheDocument();
  });

  it("explains why a catch-all doesn't match its bare prefix", async () => {
    const user = userEvent.setup();
    render(<PatternMatcher />);

    await user.click(screen.getByRole("radio", { name: "app/docs/[...slug]/page.tsx" }));
    await user.click(screen.getByRole("button", { name: "Try /docs" }));

    expect(screen.getByRole("status", { name: "Match result" })).toHaveTextContent("Doesn’t match");
    expect(screen.getByText(/needs at least one segment/)).toBeInTheDocument();
  });

  it("matches an optional catch-all with no segments and a typed URL", async () => {
    const user = userEvent.setup();
    render(<PatternMatcher />);

    await user.click(screen.getByRole("radio", { name: "app/shop/[[...slug]]/page.tsx" }));
    expect(screen.getByRole("textbox", { name: "URL to match" })).toHaveValue("/shop");
    expect(screen.getByText("{ slug: undefined }")).toBeInTheDocument();

    const input = screen.getByRole("textbox", { name: "URL to match" });
    await user.clear(input);
    await user.paste("/shop/a/b?sort=price");
    expect(screen.getByText('{ slug: ["a", "b"] }')).toBeInTheDocument();
  });
});
