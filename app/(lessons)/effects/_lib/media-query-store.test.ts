import { afterEach, describe, expect, it, vi } from "vitest";
import { createMediaQueryStore } from "./media-query-store";

/** jsdom has no matchMedia: a minimal fake whose `matches` can be flipped. */
function fakeMatchMedia(initial: boolean) {
  const target = new EventTarget();
  let matches = initial;
  const matchMedia = vi.fn((query: string) => ({
    get matches() {
      return matches;
    },
    media: query,
    addEventListener: target.addEventListener.bind(target),
    removeEventListener: target.removeEventListener.bind(target),
  }));
  return {
    matchMedia,
    set(next: boolean) {
      matches = next;
      target.dispatchEvent(new Event("change"));
    },
  };
}

describe("createMediaQueryStore", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("reads the query lazily, notifies on change, and uses a fixed server snapshot", () => {
    const fake = fakeMatchMedia(false);
    // Creating the store must not touch window: it also runs on the server.
    const store = createMediaQueryStore("(prefers-color-scheme: dark)");
    vi.stubGlobal("matchMedia", fake.matchMedia);
    expect(fake.matchMedia).not.toHaveBeenCalled();

    const onChange = vi.fn();
    const unsubscribe = store.subscribe(onChange);
    expect(store.getSnapshot()).toBe(false);

    fake.set(true);
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(store.getSnapshot()).toBe(true);
    expect(fake.matchMedia).toHaveBeenCalledWith("(prefers-color-scheme: dark)");

    unsubscribe();
    fake.set(false);
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(store.getServerSnapshot()).toBe(false);
  });
});
