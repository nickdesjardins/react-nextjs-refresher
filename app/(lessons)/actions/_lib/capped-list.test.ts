import { describe, expect, it } from "vitest";
import { appendCapped } from "./capped-list";

describe("appendCapped", () => {
  it("appends the item, keeps only the newest ones and leaves the input alone", () => {
    const list = [1, 2, 3];
    expect(appendCapped(list, 4, 3)).toEqual([2, 3, 4]);
    expect(appendCapped([1], 2, 3)).toEqual([1, 2]);
    expect(list).toEqual([1, 2, 3]);
  });
});
