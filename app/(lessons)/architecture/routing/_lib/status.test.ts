import { describe, expect, it } from "vitest";
import { describeResult, hasNoindex } from "./status";

describe("hasNoindex", () => {
  it("finds the robots tag Next.js adds when notFound() renders", () => {
    expect(hasNoindex('<head><meta name="robots" content="noindex"/></head>')).toBe(true);
  });

  it("accepts other attribute orders and extra directives", () => {
    expect(hasNoindex('<meta content="noindex, nofollow" name="robots">')).toBe(true);
    expect(hasNoindex("<META NAME='robots' CONTENT='NOINDEX'>")).toBe(true);
  });

  it("ignores pages that allow indexing, other meta tags and the word in body text", () => {
    expect(hasNoindex('<meta name="robots" content="index, follow">')).toBe(false);
    expect(hasNoindex('<meta name="description" content="noindex">')).toBe(false);
    expect(hasNoindex("<p>Next.js adds a noindex robots tag.</p>")).toBe(false);
    expect(hasNoindex("")).toBe(false);
  });
});

describe("describeResult", () => {
  const target = { label: "A slug with no post", href: "/architecture/routing/posts/no-such-post" };

  it("reports the status, and the robots tag when there is one", () => {
    expect(describeResult(target, { href: target.href, status: 200, noindex: true })).toBe(
      "A slug with no post: 200 with noindex.",
    );
    expect(describeResult(target, { href: target.href, status: 404, noindex: false })).toBe("A slug with no post: 404.");
  });

  it("reports the stored 404 a production build serves after the first request", () => {
    expect(describeResult(target, { href: target.href, status: 404, noindex: true })).toBe(
      "A slug with no post: 404 with noindex.",
    );
  });

  it("reports a failed request", () => {
    expect(describeResult(target, { href: target.href, error: "The request failed." })).toBe(
      "A slug with no post: the request failed.",
    );
  });
});
