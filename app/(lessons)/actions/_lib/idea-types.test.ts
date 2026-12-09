import { describe, expect, it } from "vitest";
import { IDEA_LIMITS, readIdeaTitle } from "./idea-types";

function withTitle(title: string): FormData {
  const data = new FormData();
  data.append("title", title);
  return data;
}

describe("readIdeaTitle", () => {
  it("returns the trimmed title when it has 3 to 60 characters, otherwise null", () => {
    expect(readIdeaTitle(withTitle("  Dark mode  "))).toBe("Dark mode");
    expect(readIdeaTitle(withTitle("x".repeat(IDEA_LIMITS.title)))).toHaveLength(IDEA_LIMITS.title);

    expect(readIdeaTitle(new FormData())).toBeNull();
    expect(readIdeaTitle(withTitle("  ab  "))).toBeNull();
    expect(readIdeaTitle(withTitle("x".repeat(IDEA_LIMITS.title + 1)))).toBeNull();
  });
});
