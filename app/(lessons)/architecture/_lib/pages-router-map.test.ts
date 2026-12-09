// @vitest-environment node
import { existsSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { lessonLink, withLessonLinks } from "./lesson-links";
import { PAGES_ROUTER_MAP, filterMappings, splitInlineCode } from "./pages-router-map";

// This file sits in app/(lessons)/architecture/_lib/, four levels below the repo root.
const REPO_ROOT = fileURLToPath(new URL("../../../../", import.meta.url));

describe("PAGES_ROUTER_MAP", () => {
  it("links every row to lessons that exist in the module registry", () => {
    const resolved = withLessonLinks(PAGES_ROUTER_MAP);
    for (const row of resolved) {
      for (const link of row.links) expect(link.label, link.href).not.toBe("");
    }
  });

  it("names only files that exist", () => {
    const files = PAGES_ROUTER_MAP.flatMap((row) => (row.file ? [row.file] : []));
    expect(files.length).toBeGreaterThan(0);
    for (const file of files) expect(existsSync(join(REPO_ROOT, file)), file).toBe(true);
  });

  it("covers the Pages Router APIs the cheat sheet points here for", () => {
    const thens = PAGES_ROUTER_MAP.map((row) => row.then).join(" ");
    for (const api of ["getStaticProps", "getServerSideProps", "getStaticPaths", "next/head", "next/router", "_app"]) {
      expect(thens).toContain(api);
    }
  });
});

describe("lessonLink", () => {
  it("labels a link with the lesson's title", () => {
    expect(lessonLink("/architecture#special-files")).toEqual({
      href: "/architecture#special-files",
      label: "The special files and how they nest",
    });
  });

  it("throws for an anchor that no lesson has", () => {
    expect(() => lessonLink("/architecture#no-such-lesson")).toThrow();
  });
});

describe("filterMappings", () => {
  it("matches either column, ignoring case and backticks", () => {
    const rows = filterMappings(PAGES_ROUTER_MAP, "GETSTATIC", "all");
    expect(rows.map((row) => row.then)).toEqual(
      expect.arrayContaining(["`getStaticProps`", "`getStaticPaths`"]),
    );
    expect(filterMappings(PAGES_ROUTER_MAP, "generateStaticParams", "all")).toHaveLength(1);
  });

  it("narrows to one category", () => {
    const rows = filterMappings(PAGES_ROUTER_MAP, "", "navigation");
    expect(rows.length).toBeGreaterThan(0);
    expect(rows.every((row) => row.category === "navigation")).toBe(true);
  });
});

describe("splitInlineCode", () => {
  it("splits text and code spans", () => {
    expect(splitInlineCode("The `metadata` export")).toEqual([
      { text: "The ", code: false },
      { text: "metadata", code: true },
      { text: " export", code: false },
    ]);
  });
});
