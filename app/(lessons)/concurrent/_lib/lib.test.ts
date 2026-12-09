import { describe, expect, it } from "vitest";
import { shortHash, slowHash } from "./busy-work";
import { cartReducer, MAX_CART_ITEMS } from "./cart";
import { changelogEntry, logLine, splitMatches } from "./fake-data";
import { normalizeSettings } from "./settings";
import { formatTemperature } from "./units";

describe("formatTemperature", () => {
  it("formats Celsius and converts to Fahrenheit, rounding to whole degrees", () => {
    expect(formatTemperature(21, "celsius")).toBe("21 °C");
    expect(formatTemperature(21, "fahrenheit")).toBe("70 °F");
    expect(formatTemperature(-40, "fahrenheit")).toBe("-40 °F");
  });
});

describe("cartReducer", () => {
  it("adds products in a fixed cycle, stops at the cap, and clears", () => {
    let items = cartReducer([], { type: "add" });
    items = cartReducer(items, { type: "add" });
    expect(items).toEqual(["Notebook", "Pencil"]);

    for (let i = 0; i < MAX_CART_ITEMS + 3; i++) items = cartReducer(items, { type: "add" });
    expect(items).toHaveLength(MAX_CART_ITEMS);

    expect(cartReducer(items, { type: "clear" })).toEqual([]);
  });

  it("returns the same array when nothing changes, so state stays referentially equal", () => {
    const empty: readonly string[] = [];
    expect(cartReducer(empty, { type: "clear" })).toBe(empty);
  });
});

describe("slow work and fake data", () => {
  it("slowHash is deterministic, so calling it during render is pure", () => {
    expect(slowHash(7, 1000)).toBe(slowHash(7, 1000));
    expect(slowHash(7, 1000)).not.toBe(slowHash(8, 1000));
    expect(shortHash(slowHash(7, 1000))).toMatch(/^[0-9a-f]{7}$/);
  });

  it("generates the same rows for the same index", () => {
    expect(changelogEntry(3)).toEqual(changelogEntry(3));
    expect(logLine(7)).toBe(logLine(7));
    expect(logLine(7)).toMatch(/^(GET|POST|PUT|DELETE) \/\S+ \d{3} \d+ms$/);
  });

  it("splitMatches marks every case-insensitive match", () => {
    expect(splitMatches("GET /api/cart 200", "a")).toEqual([
      { text: "GET /", match: false },
      { text: "a", match: true },
      { text: "pi/c", match: false },
      { text: "a", match: true },
      { text: "rt 200", match: false },
    ]);
    expect(splitMatches("POST /login", "post")).toEqual([
      { text: "POST", match: true },
      { text: " /login", match: false },
    ]);
    expect(splitMatches("GET /search", "")).toEqual([{ text: "GET /search", match: false }]);
  });
});

describe("normalizeSettings", () => {
  it("trims the display name and replaces a blank one", () => {
    expect(normalizeSettings({ displayName: "  Grace  ", theme: "dark" })).toEqual({ displayName: "Grace", theme: "dark" });
    expect(normalizeSettings({ displayName: "   ", theme: "light" }).displayName).toBe("Anonymous");
  });
});
