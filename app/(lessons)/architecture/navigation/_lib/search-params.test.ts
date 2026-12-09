import { describe, expect, it } from "vitest";
import { MAX_QUERY_LENGTH, buildHref, filterUpdates, parseStep, readFilter } from "./search-params";

describe("readFilter", () => {
  it("falls back to an empty query and the default sort", () => {
    expect(readFilter({})).toEqual({ q: "", sort: "name" });
    expect(readFilter({ sort: "random" })).toEqual({ q: "", sort: "name" });
  });

  it("takes the first value of a repeated key and caps the query length", () => {
    expect(readFilter({ q: ["link", "form"], sort: ["import", "name"] })).toEqual({ q: "link", sort: "import" });
    expect(readFilter({ q: "x".repeat(200) }).q).toHaveLength(MAX_QUERY_LENGTH);
  });
});

describe("buildHref", () => {
  it("changes only the keys it is given and keeps the others in order", () => {
    expect(buildHref("/nav", "?step=2&ref=readout", { q: "link" })).toBe("/nav?step=2&ref=readout&q=link");
    expect(buildHref("/nav", "?q=old&step=2", { q: "new" })).toBe("/nav?q=new&step=2");
  });

  it("removes keys set to null or an empty string, and drops a lone question mark", () => {
    expect(buildHref("/nav", "?q=link&step=2", { q: null })).toBe("/nav?step=2");
    expect(buildHref("/nav", "?q=link", { q: "" })).toBe("/nav");
  });
});

describe("filterUpdates", () => {
  it("leaves defaults out of the URL and keeps the query as typed", () => {
    expect(filterUpdates("", "name")).toEqual({ q: null, sort: null });
    expect(filterUpdates("use link ", "import")).toEqual({ q: "use link ", sort: "import" });
  });
});

describe("parseStep", () => {
  it("accepts whole numbers up to 999 and treats anything else as 0", () => {
    expect(parseStep("3")).toBe(3);
    expect(parseStep(null)).toBe(0);
    expect(parseStep("-1")).toBe(0);
    expect(parseStep("2.5")).toBe(0);
    expect(parseStep("1000")).toBe(0);
  });
});
