import { describe, expect, it } from "vitest";
import { classifyFolder, resolveRoute } from "./resolve-route";

const GALLERY = "app/(lessons)/architecture/routing/gallery";

describe("classifyFolder", () => {
  it("recognizes every folder convention", () => {
    expect(classifyFolder("blog")).toEqual({ kind: "segment", urlName: "blog", escaped: false });
    expect(classifyFolder("(lessons)")).toEqual({ kind: "group" });
    expect(classifyFolder("_lib")).toEqual({ kind: "private" });
    expect(classifyFolder("@modal")).toEqual({ kind: "slot", slot: "modal" });
    expect(classifyFolder("[slug]")).toEqual({ kind: "dynamic", param: "slug" });
    expect(classifyFolder("[...slug]")).toEqual({ kind: "catch-all", param: "slug" });
    expect(classifyFolder("[[...slug]]")).toEqual({ kind: "optional-catch-all", param: "slug" });
    expect(classifyFolder("%5Fdrafts")).toEqual({ kind: "segment", urlName: "_drafts", escaped: true });
  });

  it("reads intercept markers before route groups, longest marker first", () => {
    expect(classifyFolder("(.)photo")).toEqual({ kind: "intercept", marker: "(.)", target: "photo" });
    expect(classifyFolder("(..)photo")).toEqual({ kind: "intercept", marker: "(..)", target: "photo" });
    expect(classifyFolder("(..)(..)photo")).toEqual({ kind: "intercept", marker: "(..)(..)", target: "photo" });
    expect(classifyFolder("(...)photo")).toEqual({ kind: "intercept", marker: "(...)", target: "photo" });
    expect(classifyFolder("(..)").kind).toBe("invalid");
  });
});

describe("resolveRoute: pages and route handlers", () => {
  it("serves page.tsx at its folder's URL", () => {
    expect(resolveRoute("app/page.tsx")).toMatchObject({ status: "page", url: "/" });
    expect(resolveRoute("app/blog/authors/page.tsx")).toMatchObject({ status: "page", url: "/blog/authors" });
  });

  it("leaves route groups out of the URL and says so", () => {
    const result = resolveRoute("app/(lessons)/hooks/page.tsx");
    expect(result).toMatchObject({ status: "page", url: "/hooks", headline: "Served at /hooks" });
    expect(result.notes).toContain("(lessons) is left out of the URL.");
    expect(result.parts.map((part) => part.role)).toEqual(["root", "group", "segment", "file"]);
  });

  it("keeps bracketed segments in the URL pattern", () => {
    expect(resolveRoute("app/blog/[slug]/page.tsx")).toMatchObject({ status: "page", url: "/blog/[slug]" });
    expect(resolveRoute("app/shop/[...slug]/page.tsx").parts[2].role).toBe("catch-all");
    expect(resolveRoute("app/docs/[[...slug]]/page.tsx")).toMatchObject({ url: "/docs/[[...slug]]" });
  });

  it("serves route.ts as an HTTP endpoint", () => {
    expect(resolveRoute("app/api/posts/route.ts")).toMatchObject({ status: "route", url: "/api/posts" });
  });

  it("turns a %5F prefix into a URL segment that starts with an underscore", () => {
    expect(resolveRoute("app/%5Fdrafts/page.tsx")).toMatchObject({ status: "page", url: "/_drafts" });
  });
});

describe("resolveRoute: files without a URL", () => {
  it("stops at a private folder, whatever the file is called", () => {
    const result = resolveRoute("app/(lessons)/architecture/_lessons/organizing.tsx");
    expect(result).toMatchObject({ status: "not-routable", reason: "private-folder", url: null });
    expect(result.parts.map((part) => part.role)).toEqual(["root", "group", "segment", "private", "ignored"]);
    expect(resolveRoute("app/blog/_components/page.tsx").reason).toBe("private-folder");
  });

  it("gives special files no URL of their own", () => {
    expect(resolveRoute("app/(lessons)/layout.tsx")).toMatchObject({ status: "not-routable", reason: "special-file" });
    expect(resolveRoute("app/blog/loading.tsx").reason).toBe("special-file");
    expect(resolveRoute("app/not-found.tsx").explanation).toContain("match no route");
  });

  it("treats every other file as colocated code", () => {
    expect(resolveRoute("app/blog/post-card.tsx")).toMatchObject({ status: "not-routable", reason: "not-a-route-file" });
    expect(resolveRoute("app/globals.css").reason).toBe("not-a-route-file");
    expect(resolveRoute("app/blog/page.mdx").explanation).toContain("pageExtensions");
  });

  it("models the metadata files this app uses or the docs place at the root", () => {
    expect(resolveRoute("app/favicon.ico")).toMatchObject({ status: "metadata", url: "/favicon.ico" });
    expect(resolveRoute("app/blog/favicon.ico")).toMatchObject({ status: "metadata", url: null });
    expect(resolveRoute("app/robots.ts")).toMatchObject({ status: "metadata", url: "/robots.txt" });
    expect(resolveRoute("app/blog/sitemap.xml")).toMatchObject({ status: "metadata", url: "/blog/sitemap.xml" });
  });

  it("only treats a manifest at the root of app/ as working", () => {
    expect(resolveRoute("app/manifest.ts").explanation).toContain("links from <head>");
    expect(resolveRoute("app/blog/manifest.json").explanation).toContain("only works directly inside app/");
  });

  it("accepts each metadata image only in the formats Next.js matches", () => {
    expect(resolveRoute("app/blog/opengraph-image.png").status).toBe("metadata");
    expect(resolveRoute("app/blog/opengraph-image.tsx").status).toBe("metadata");
    expect(resolveRoute("app/apple-icon.svg").reason).toBe("not-a-route-file");
  });

  it("doesn't mistake inherited object keys for special files", () => {
    expect(resolveRoute("app/blog/constructor.tsx").reason).toBe("not-a-route-file");
    expect(resolveRoute("app/blog/toString.ts").reason).toBe("not-a-route-file");
  });
});

describe("resolveRoute: slots and intercepting routes", () => {
  it("renders a slot page inside the parent layout instead of giving it a URL", () => {
    const result = resolveRoute(`${GALLERY}/@modal/page.tsx`);
    expect(result).toMatchObject({ status: "slot", url: "/architecture/routing/gallery" });
    expect(result.explanation).toContain("layout in gallery/");
    expect(resolveRoute(`${GALLERY}/@modal/default.tsx`).reason).toBe("special-file");
  });

  it("does not count the slot folder when (.) intercepts", () => {
    const result = resolveRoute(`${GALLERY}/@modal/(.)photo/[id]/page.tsx`);
    expect(result).toMatchObject({ status: "intercepting", url: "/architecture/routing/gallery/photo/[id]" });
    expect(result.explanation).toContain("from inside /architecture/routing/gallery");
    expect(result.explanation).toContain("@modal slot");
  });

  it("steps up one segment per (..) and back to the root for (...)", () => {
    const base = "app/store/shoes/sale/@modal";
    expect(resolveRoute(`${base}/(.)photo/[id]/page.tsx`).url).toBe("/store/shoes/sale/photo/[id]");
    expect(resolveRoute(`${base}/(..)photo/[id]/page.tsx`).url).toBe("/store/shoes/photo/[id]");
    expect(resolveRoute(`${base}/(..)(..)photo/[id]/page.tsx`).url).toBe("/store/photo/[id]");
    expect(resolveRoute(`${base}/(...)photo/[id]/page.tsx`).url).toBe("/photo/[id]");
    expect(resolveRoute("app/feed/(..)photo/[id]/page.tsx").url).toBe("/photo/[id]");
  });

  it("rejects a marker that steps above the root", () => {
    expect(resolveRoute("app/feed/(..)(..)photo/page.tsx").status).toBe("invalid");
  });

  it("doesn't guess when (..) would step over a route group", () => {
    expect(resolveRoute("app/feed/(group)/(..)photo/page.tsx")).toMatchObject({ status: "intercepting", url: null });
    // A group further up is not stepped over, so the target is clear.
    expect(resolveRoute("app/(group)/feed/(..)photo/page.tsx")).toMatchObject({ status: "intercepting", url: "/photo" });
  });
});

describe("resolveRoute: folders and input handling", () => {
  it("resolves folders when the path ends with a slash", () => {
    expect(resolveRoute("app/(lessons)/hooks/")).toMatchObject({ status: "folder", url: "/hooks" });
    expect(resolveRoute("app/(lessons)/").explanation).toContain("route group");
    expect(resolveRoute("app")).toMatchObject({ status: "folder", url: "/" });
    expect(resolveRoute("app/blog/[...slug]")).toMatchObject({ status: "folder", url: "/blog/[...slug]" });
  });

  it("normalizes slashes, a leading slash and the src/ folder", () => {
    expect(resolveRoute("  /app\\blog\\page.tsx ")).toMatchObject({ status: "page", url: "/blog" });
    const fromSrc = resolveRoute("src/app/page.tsx");
    expect(fromSrc).toMatchObject({ status: "page", url: "/" });
    expect(fromSrc.notes[0]).toContain("src/");
  });

  it("rejects paths outside app/", () => {
    expect(resolveRoute("").status).toBe("invalid");
    expect(resolveRoute("components/button.tsx").status).toBe("invalid");
    expect(resolveRoute("app/../secrets.ts").status).toBe("invalid");
  });
});
