import { afterEach, describe, expect, it, vi } from "vitest";
import { createWindowSizeStore } from "./window-size-store";

function resizeTo(width: number, height: number) {
  vi.stubGlobal("innerWidth", width);
  vi.stubGlobal("innerHeight", height);
  window.dispatchEvent(new Event("resize"));
}

describe("createWindowSizeStore", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("returns the same snapshot object until the size changes", () => {
    resizeTo(800, 600);
    const store = createWindowSizeStore();

    const first = store.getSnapshot();
    expect(first).toEqual({ width: 800, height: 600 });
    // Same object on every call: React sees "no change" and doesn't re-render.
    expect(store.getSnapshot()).toBe(first);

    resizeTo(1024, 600);
    const second = store.getSnapshot();
    expect(second).toEqual({ width: 1024, height: 600 });
    expect(second).not.toBe(first);
    // The old snapshot was replaced, not mutated.
    expect(first).toEqual({ width: 800, height: 600 });
  });

  it("notifies subscribers on resize and has no server snapshot", () => {
    const store = createWindowSizeStore();
    const onChange = vi.fn();
    const unsubscribe = store.subscribe(onChange);

    resizeTo(500, 400);
    expect(onChange).toHaveBeenCalledTimes(1);

    unsubscribe();
    resizeTo(600, 400);
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(store.getServerSnapshot()).toBeNull();
  });
});
