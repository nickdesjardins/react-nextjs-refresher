import { describe, expect, it } from "vitest";
import { IDEA_LIMITS, readIdeaTitle } from "./idea-types";

function withTitle(title: string): FormData {
  const data = new FormData();
  data.append("title", title);
  return data;
}

describe("readIdeaTitle", () => {
  it("returns the cleaned title when it has 3 to 60 characters, otherwise null", () => {
    expect(readIdeaTitle(withTitle("  Dark mode  "))).toBe("Dark mode");
    expect(readIdeaTitle(withTitle("x".repeat(IDEA_LIMITS.title)))).toHaveLength(IDEA_LIMITS.title);

    expect(readIdeaTitle(new FormData())).toBeNull();
    expect(readIdeaTitle(withTitle("  ab  "))).toBeNull();
    expect(readIdeaTitle(withTitle("x".repeat(IDEA_LIMITS.title + 1)))).toBeNull();
  });

  it("cleans the title before checking its length", () => {
    expect(readIdeaTitle(withTitle("Dark\n\nmode\u202E"))).toBe("Dark mode");
    // trim() keeps zero-width spaces, so without cleaning these three would pass the 3-character minimum.
    expect(readIdeaTitle(withTitle("\u200B\u200B\u200B"))).toBeNull();
  });
});
