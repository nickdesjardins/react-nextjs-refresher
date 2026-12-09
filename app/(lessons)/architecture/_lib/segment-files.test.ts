import { describe, expect, it } from "vitest";
import { layersFor, outcomeFor, replacedLayers, type SegmentFiles } from "./segment-files";

const ALL: SegmentFiles = { layout: true, template: true, error: true, loading: true, "not-found": true };
const NONE: SegmentFiles = { layout: false, template: false, error: false, loading: false, "not-found": false };

describe("layersFor", () => {
  it("nests the files in the documented order, page last", () => {
    expect(layersFor(ALL, "page").map((layer) => layer.file)).toEqual([
      "layout.tsx",
      "template.tsx",
      "error.tsx",
      "loading.tsx",
      "not-found.tsx",
      "page.tsx",
    ]);
  });

  it("keeps the order when files are missing", () => {
    expect(layersFor({ ...NONE, "not-found": true, layout: true }, "page").map((layer) => layer.id)).toEqual([
      "layout",
      "not-found",
      "page",
    ]);
  });

  it("wraps a route handler in nothing", () => {
    expect(layersFor(ALL, "route").map((layer) => layer.id)).toEqual(["route"]);
  });

  it("marks only error.tsx as always a Client Component", () => {
    expect(layersFor(ALL, "page").filter((layer) => layer.alwaysClient).map((layer) => layer.id)).toEqual(["error"]);
  });
});

describe("outcomeFor", () => {
  it("lets the segment's own boundaries handle the page", () => {
    expect(outcomeFor(ALL, "page", "suspend").handledBy).toBe("loading");
    expect(outcomeFor(ALL, "page", "page-throws").handledBy).toBe("error");
    expect(outcomeFor(ALL, "page", "not-found").handledBy).toBe("not-found");
  });

  it("hands everything to a parent segment when the file is missing", () => {
    expect(outcomeFor(NONE, "page", "suspend")).toMatchObject({ handledBy: "parent" });
    expect(outcomeFor(NONE, "page", "suspend").message).toContain("next build fails");
    expect(outcomeFor(NONE, "page", "page-throws").message).toContain("global-error.tsx");
    expect(outcomeFor(NONE, "page", "not-found").message).toContain("app/not-found.tsx");
  });

  it("never lets a segment's error.tsx catch its own layout", () => {
    const outcome = outcomeFor(ALL, "page", "layout-throws");
    expect(outcome.handledBy).toBe("parent");
    expect(outcome.message).toContain("can’t catch the layout’s own errors");
    expect(outcomeFor(NONE, "page", "layout-throws").handledBy).toBe("none");
  });

  it("doesn't apply UI states to a route handler", () => {
    expect(outcomeFor(ALL, "route", "page-throws").handledBy).toBe("route");
  });
});

describe("replacedLayers", () => {
  it("replaces only what sits inside the handling boundary", () => {
    const layers = layersFor(ALL, "page");
    expect(replacedLayers(layers, "error")).toEqual(["loading", "not-found", "page"]);
    expect(replacedLayers(layers, "parent")).toHaveLength(layers.length);
    expect(replacedLayers(layers, "page")).toEqual([]);
  });
});
