import { describe, expect, it } from "vitest";
import { cheatSheet } from "./cheatsheet";
import { cx } from "./cx";
import { dedent } from "./dedent";
import { modules } from "./modules";
import { lessonProps } from "./modules/helpers";
import { findActiveHref } from "./nav";
import { slugify } from "./slugify";

describe("cx", () => {
  it("joins truthy class names and skips falsy ones", () => {
    expect(cx("a", false, null, undefined, "b")).toBe("a b");
  });
});

describe("dedent", () => {
  it("removes common indentation and surrounding blank lines", () => {
    const input = `
        function hi() {
          return 1;
        }
    `;
    expect(dedent(input)).toBe("function hi() {\n  return 1;\n}");
  });

  it("keeps relative indentation and ignores whitespace-only lines", () => {
    expect(dedent("\n    a\n\n      b\n")).toBe("a\n\n  b");
  });
});

describe("slugify", () => {
  it("produces lowercase, dash-separated ids", () => {
    expect(slugify("useState & batching!")).toBe("usestate-batching");
    expect(slugify("  Crème brûlée  ")).toBe("creme-brulee");
  });
});

describe("findActiveHref", () => {
  const hrefs = ["/architecture", "/architecture/routing", "/hooks"];

  it("prefers the most specific matching href", () => {
    expect(findActiveHref("/architecture/routing/posts/a", hrefs)).toBe("/architecture/routing");
    expect(findActiveHref("/architecture", hrefs)).toBe("/architecture");
  });

  it("does not match partial segment names", () => {
    expect(findActiveHref("/hooksmith", hrefs)).toBeNull();
  });

  it("returns null without a pathname", () => {
    expect(findActiveHref(null, hrefs)).toBeNull();
  });
});

describe("module registry", () => {
  const pages = modules.flatMap((module) => module.pages);

  it("numbers modules 1..n in order", () => {
    expect(modules.map((module) => module.number)).toEqual(modules.map((_, index) => index + 1));
  });

  it("has unique page hrefs", () => {
    const hrefs = pages.map((page) => page.href);
    expect(new Set(hrefs).size).toBe(hrefs.length);
  });

  // Pages you navigate away from stay in the DOM (hidden by <Activity>), so
  // lesson anchor ids must be unique across the whole app, not just per page.
  it("has lesson ids that are unique across all pages", () => {
    const ids = pages.flatMap((page) => page.lessons.map((lesson) => lesson.id));
    const duplicates = ids.filter((id, index) => ids.indexOf(id) !== index);
    expect(duplicates).toEqual([]);
  });

  it("looks up lesson numbers and throws for unknown ids", () => {
    const page = pages[0];
    expect(lessonProps(page, page.lessons[0].id).number).toBe(1);
    expect(() => lessonProps(page, "does-not-exist")).toThrow(/Unknown lesson id/);
  });
});

describe("cheat sheet", () => {
  it("links only to lessons that exist", () => {
    const pagesByHref = new Map(modules.flatMap((module) => module.pages).map((page) => [page.href, page]));
    for (const entry of cheatSheet) {
      const [path, anchor] = entry.href.split("#");
      const page = pagesByHref.get(path);
      expect(page, `${entry.href} points to an unknown page`).toBeDefined();
      if (anchor) {
        expect(
          page?.lessons.some((lesson) => lesson.id === anchor),
          `${entry.href} points to an unknown lesson`,
        ).toBe(true);
      }
    }
  });
});
