import { describe, expect, it } from "vitest";
import {
  findPost,
  listPosts,
  MISSING_SLUG,
  postHref,
  prerenderedSlugs,
  takeFailure,
  type FailureSwitch,
} from "./posts-data";

describe("posts data", () => {
  it("gives generateStaticParams at least one slug, as Cache Components requires", () => {
    expect(prerenderedSlugs()).toEqual(["folders-become-urls", "params-is-a-promise"]);
  });

  it("has unique slugs, and none of them is the missing slug", () => {
    const slugs = listPosts().map((post) => post.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    expect(slugs).not.toContain(MISSING_SLUG);
    expect(findPost(MISSING_SLUG)).toBeNull();
  });

  it("keeps the slugs the lessons link to by name, each with its demo behavior", () => {
    expect(findPost("folders-become-urls")?.demo).toBe("prerendered");
    expect(findPost("rendered-on-request")?.demo).toBe("slow");
    expect(findPost("fails-once")?.demo).toBe("fails-once");
  });

  it("returns copies, so a caller can't change the source data", () => {
    const post = findPost("fails-once");
    expect(post).not.toBeNull();
    post!.title = "Changed";
    post!.paragraphs.push("Extra");

    const again = findPost("fails-once");
    expect(again?.title).toBe("A post that fails once");
    expect(again?.paragraphs).not.toContain("Extra");
  });

  it("builds post URLs under the routing lab", () => {
    expect(postHref("fails-once")).toBe("/architecture/routing/posts/fails-once");
  });
});

describe("takeFailure", () => {
  it("fails only the first check after the switch is armed", () => {
    const failure: FailureSwitch = { armed: true };
    expect(takeFailure(failure)).toBe(true);
    expect(failure.armed).toBe(false);
    expect(takeFailure(failure)).toBe(false);
    expect(takeFailure(failure)).toBe(false);

    failure.armed = true;
    expect(takeFailure(failure)).toBe(true);
    expect(takeFailure(failure)).toBe(false);
  });
});
