import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { removeIdea, upvoteIdea } from "../_lib/actions";
import type { Idea, UpvoteResult } from "../_lib/idea-types";
import { IdeaList } from "./idea-list";

vi.mock("../_lib/actions", () => ({ removeIdea: vi.fn(), upvoteIdea: vi.fn() }));

afterEach(() => {
  vi.resetAllMocks();
});

const ideas: Idea[] = [
  { id: "idea-1", title: "Dark mode for code blocks", votes: 4 },
  { id: "idea-2", title: "A printable cheat sheet", votes: 1 },
];

describe("IdeaList", () => {
  it("tracks the upvote in its own row and logs what the action returned", async () => {
    const result = Promise.withResolvers<UpvoteResult>();
    vi.mocked(upvoteIdea).mockReturnValue(result.promise);
    const user = userEvent.setup();
    render(<IdeaList ideas={ideas} />);

    await user.click(screen.getByRole("button", { name: "Upvote “Dark mode for code blocks”" }));

    expect(upvoteIdea).toHaveBeenCalledWith("idea-1");
    expect(screen.getByRole("button", { name: "Upvote “Dark mode for code blocks”" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Upvote “A printable cheat sheet”" })).toBeEnabled();
    const log = screen.getByRole("log", { name: "What upvoteIdea returned" });
    expect(log).toHaveTextContent('upvoteIdea("idea-1") called inside startTransition');

    await act(async () => {
      result.resolve({ ok: true, title: "Dark mode for code blocks", votes: 5 });
    });

    expect(log).toHaveTextContent("Returned { ok: true, votes: 5 } for “Dark mode for code blocks”");
    expect(screen.getByRole("button", { name: "Upvote “Dark mode for code blocks”" })).toBeEnabled();
  });

  it("removes through a form action bound to the idea's id", async () => {
    const user = userEvent.setup();
    render(<IdeaList ideas={ideas} />);

    await user.click(screen.getByRole("button", { name: "Remove “A printable cheat sheet”" }));

    // bind(null, idea.id) puts the id first; React adds the FormData after it.
    expect(removeIdea).toHaveBeenCalledWith("idea-2", expect.any(FormData));
  });
});
