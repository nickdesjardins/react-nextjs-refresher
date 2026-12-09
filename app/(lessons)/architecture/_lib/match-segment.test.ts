import { describe, expect, it } from "vitest";
import { formatParams, matchPattern, paramsType, parsePattern, urlSegments } from "./match-segment";

describe("matchPattern", () => {
  it("matches [slug] against exactly one segment", () => {
    expect(matchPattern("/blog/[slug]", "/blog/hello-world")).toEqual({
      matches: true,
      params: { slug: "hello-world" },
    });
    const tooLong = matchPattern("/blog/[slug]", "/blog/2024/recap");
    expect(tooLong.matches).toBe(false);
    expect(!tooLong.matches && tooLong.reason).toContain("“recap” is left over");
    expect(matchPattern("/blog/[slug]", "/blog").matches).toBe(false);
  });

  it("collects one or more segments into an array for [...slug]", () => {
    expect(matchPattern("/docs/[...slug]", "/docs/a")).toEqual({ matches: true, params: { slug: ["a"] } });
    expect(matchPattern("/docs/[...slug]", "/docs/a/b/c")).toEqual({ matches: true, params: { slug: ["a", "b", "c"] } });
    const empty = matchPattern("/docs/[...slug]", "/docs");
    expect(!empty.matches && empty.reason).toContain("[[...slug]]");
  });

  it("also matches zero segments for [[...slug]], with the param undefined", () => {
    expect(matchPattern("/shop/[[...slug]]", "/shop")).toEqual({ matches: true, params: { slug: undefined } });
    expect(matchPattern("/shop/[[...slug]]", "/shop/a/b")).toEqual({ matches: true, params: { slug: ["a", "b"] } });
  });

  it("explains a static segment that doesn't match", () => {
    const result = matchPattern("/blog/[slug]", "/blogs/hello");
    expect(!result.matches && result.reason).toBe("“blogs” doesn’t match the static segment “blog”.");
  });

  it("ignores the query string, the hash and a trailing slash", () => {
    expect(matchPattern("/blog/[slug]", "/blog/hello/?ref=home#top")).toEqual({
      matches: true,
      params: { slug: "hello" },
    });
    expect(urlSegments("blog//hello")).toEqual(["blog", "hello"]);
  });
});

describe("pattern helpers", () => {
  it("rejects a catch-all that isn't last", () => {
    expect(() => parsePattern("/docs/[...slug]/edit")).toThrow();
  });

  it("prints params and their types like the docs", () => {
    expect(formatParams({ slug: ["a", "b"] })).toBe('{ slug: ["a", "b"] }');
    expect(formatParams({ slug: undefined })).toBe("{ slug: undefined }");
    expect(paramsType("/blog/[slug]")).toBe("{ slug: string }");
    expect(paramsType("/docs/[...slug]")).toBe("{ slug: string[] }");
    expect(paramsType("/shop/[[...slug]]")).toBe("{ slug?: string[] }");
  });
});
