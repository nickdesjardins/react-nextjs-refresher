import { describe, expect, it } from "vitest";
import { filterHooks, HOOK_NAMES, sameNames } from "./hook-names";

describe("filterHooks", () => {
  it("matches case-insensitively, returns everything for an empty query, and compares by content", () => {
    expect(filterHooks("EFFECT")).toEqual(["useEffect", "useEffectEvent", "useInsertionEffect", "useLayoutEffect"]);
    expect(filterHooks("  ")).toEqual(HOOK_NAMES);
    expect(filterHooks("nothing like this")).toEqual([]);

    // A new array each call, equal by content.
    expect(filterHooks("ref")).not.toBe(filterHooks("ref"));
    expect(sameNames(filterHooks("ref"), filterHooks("ref"))).toBe(true);
    expect(sameNames(filterHooks("ref"), filterHooks("id"))).toBe(false);
  });
});
