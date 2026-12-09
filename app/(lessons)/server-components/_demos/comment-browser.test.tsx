import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { DISCUSSION } from "../_lib/fixtures";
import { CommentExplorer } from "./comment-browser";

// CommentExplorer is the part of the use() demo that holds state. It takes
// the resolved comments as a prop, so it's tested without a promise.
const listedComments = () => within(screen.getByRole("list", { name: "Comments" })).getAllByRole("listitem");

describe("CommentExplorer", () => {
  it("lists every comment, newest first, and filters by kind", async () => {
    const user = userEvent.setup();
    render(<CommentExplorer comments={DISCUSSION} />);

    const all = listedComments();
    expect(screen.getByRole("status")).toHaveTextContent("Showing 6 of 6 comments");
    expect(all).toHaveLength(6);
    expect(all[0]).toHaveTextContent("Ship a codemod from the 2.x subscribe API.");
    expect(all[5]).toHaveTextContent("Can a selector read from another store?");

    await user.click(screen.getByRole("button", { name: "Bugs" }));

    const bugs = listedComments();
    expect(screen.getByRole("button", { name: "Bugs" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("status")).toHaveTextContent("Showing 2 of 6 comments");
    expect(bugs).toHaveLength(2);
    expect(bugs[0]).toHaveTextContent("Lea Morel");
    expect(bugs[1]).toHaveTextContent("Tom Becker");
  });

  it("sorts oldest first without changing the filter", async () => {
    const user = userEvent.setup();
    render(<CommentExplorer comments={DISCUSSION} />);

    await user.click(screen.getByRole("button", { name: "Questions" }));
    await user.selectOptions(screen.getByRole("combobox", { name: "Sort" }), "Oldest first");

    const questions = listedComments();
    expect(screen.getByRole("status")).toHaveTextContent("Showing 2 of 6 comments");
    expect(questions).toHaveLength(2);
    expect(questions[0]).toHaveTextContent("Can a selector read from another store?");
    expect(questions[1]).toHaveTextContent("Does an async selector read with use() need a Suspense boundary?");
  });
});
