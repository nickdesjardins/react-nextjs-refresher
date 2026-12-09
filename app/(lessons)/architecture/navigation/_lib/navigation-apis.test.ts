import { describe, expect, it } from "vitest";
import { NAVIGATION_APIS, filterApis, isSortOrder, sortApis, type NavigationApi } from "./navigation-apis";

const names = (apis: readonly NavigationApi[]) => apis.map((api) => api.name);

describe("filterApis", () => {
  it("keeps everything for an empty or blank query", () => {
    expect(filterApis(NAVIGATION_APIS, "")).toHaveLength(NAVIGATION_APIS.length);
    expect(filterApis(NAVIGATION_APIS, "   ")).toHaveLength(NAVIGATION_APIS.length);
  });

  it("matches names and summaries, ignoring case and surrounding spaces", () => {
    expect(names(filterApis(NAVIGATION_APIS, " USELINK "))).toEqual(["useLinkStatus"]);
    // "308" only appears in permanentRedirect's summary.
    expect(names(filterApis(NAVIGATION_APIS, "308"))).toEqual(["permanentRedirect"]);
    expect(filterApis(NAVIGATION_APIS, "no such api")).toEqual([]);
  });
});

describe("sortApis", () => {
  it("sorts by name without counting the angle brackets", () => {
    const sorted = names(sortApis(NAVIGATION_APIS, "name"));
    expect(sorted.indexOf("<Form>")).toBeLessThan(sorted.indexOf("<Link>"));
    expect(sorted.indexOf("<Link>")).toBeLessThan(sorted.indexOf("notFound"));
  });

  it("groups by import path, then by name, without mutating the input", () => {
    const input = [...NAVIGATION_APIS];
    const sorted = sortApis(input, "import");
    expect(sorted.map((api) => api.importPath)).toEqual(
      [...sorted.map((api) => api.importPath)].sort((a, b) => a.localeCompare(b)),
    );
    expect(names(sorted).slice(0, 3)).toEqual(["<Form>", "<Link>", "useLinkStatus"]);
    expect(input).toEqual(NAVIGATION_APIS);
  });

  it("recognizes the two sort orders and nothing else", () => {
    expect(isSortOrder("name")).toBe(true);
    expect(isSortOrder("import")).toBe(true);
    expect(isSortOrder("NAME")).toBe(false);
    expect(isSortOrder(undefined)).toBe(false);
  });
});
