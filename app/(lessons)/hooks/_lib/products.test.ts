import { describe, expect, it } from "vitest";
import { filterProducts, INITIAL_PRODUCTS, toggleStarred } from "./products";

describe("products", () => {
  it("has 40 products with unique ids", () => {
    expect(INITIAL_PRODUCTS).toHaveLength(40);
    expect(new Set(INITIAL_PRODUCTS.map((product) => product.id)).size).toBe(40);
  });

  it("returns a new array on every call, even when nothing is filtered out", () => {
    const first = filterProducts(INITIAL_PRODUCTS, "");
    const second = filterProducts(INITIAL_PRODUCTS, "");
    expect(first).toEqual(INITIAL_PRODUCTS);
    expect(first).not.toBe(INITIAL_PRODUCTS);
    expect(first).not.toBe(second);
  });

  it("matches names case-insensitively and ignores surrounding spaces", () => {
    const lamps = filterProducts(INITIAL_PRODUCTS, "  LAMP ");
    expect(lamps.length).toBeGreaterThan(0);
    expect(lamps.every((product) => product.name.toLowerCase().includes("lamp"))).toBe(true);
    expect(filterProducts(INITIAL_PRODUCTS, "no such product")).toEqual([]);
  });

  it("toggles one star without mutating the input", () => {
    const [first, second] = INITIAL_PRODUCTS;
    const next = toggleStarred(INITIAL_PRODUCTS, first.id);
    expect(next[0]).toEqual({ ...first, starred: true });
    expect(next[1]).toBe(second);
    expect(INITIAL_PRODUCTS[0].starred).toBe(false);
    expect(toggleStarred(next, first.id)[0].starred).toBe(false);
  });
});
