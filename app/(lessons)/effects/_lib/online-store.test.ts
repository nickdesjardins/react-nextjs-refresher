import { afterEach, describe, expect, it, vi } from "vitest";
import { onlineStore } from "./online-store";

describe("onlineStore", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("reads navigator.onLine, notifies on online/offline events, and stops after unsubscribing", () => {
    const onLine = vi.spyOn(navigator, "onLine", "get").mockReturnValue(false);
    const onChange = vi.fn();

    const unsubscribe = onlineStore.subscribe(onChange);
    expect(onlineStore.getSnapshot()).toBe(false);

    window.dispatchEvent(new Event("online"));
    window.dispatchEvent(new Event("offline"));
    expect(onChange).toHaveBeenCalledTimes(2);

    unsubscribe();
    window.dispatchEvent(new Event("online"));
    expect(onChange).toHaveBeenCalledTimes(2);

    onLine.mockReturnValue(true);
    expect(onlineStore.getSnapshot()).toBe(true);
    // The server snapshot is a constant, so prerendered HTML and hydration agree.
    expect(onlineStore.getServerSnapshot()).toBe(true);
  });
});
