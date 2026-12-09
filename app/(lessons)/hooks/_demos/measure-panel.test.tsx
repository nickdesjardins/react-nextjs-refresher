import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Activity } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MeasurePanelDemo } from "./measure-panel";

/** jsdom has no ResizeObserver. This stand-in records calls and can fake a resize. */
class FakeResizeObserver {
  static instances: FakeResizeObserver[] = [];
  readonly observed: Element[] = [];
  disconnected = false;
  private readonly callback: ResizeObserverCallback;

  constructor(callback: ResizeObserverCallback) {
    this.callback = callback;
    FakeResizeObserver.instances.push(this);
  }

  observe(element: Element) {
    this.observed.push(element);
  }

  unobserve() {}

  disconnect() {
    this.disconnected = true;
  }

  /** Simulates the browser reporting a new content width. */
  resize(width: number) {
    const entry = { contentRect: { width } } as ResizeObserverEntry;
    act(() => this.callback([entry], this as unknown as ResizeObserver));
  }
}

describe("MeasurePanelDemo", () => {
  beforeEach(() => {
    FakeResizeObserver.instances = [];
    vi.stubGlobal("ResizeObserver", FakeResizeObserver);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("connects in the ref callback and disconnects in the cleanup it returns", async () => {
    const user = userEvent.setup();
    render(<MeasurePanelDemo />);
    expect(FakeResizeObserver.instances).toHaveLength(1);
    const [observer] = FakeResizeObserver.instances;
    expect(observer.observed).toHaveLength(1);

    observer.resize(312);
    expect(screen.getByRole("status", { name: "Content width" })).toHaveTextContent("312 px");

    await user.click(screen.getByRole("switch", { name: "Show the panel" }));
    expect(observer.disconnected).toBe(true);
    expect(screen.getByRole("log", { name: "Ref callback and cleanup" })).toHaveTextContent(
      "ref cleanup ran: ResizeObserver disconnected",
    );
  });

  it("runs the cleanup when Activity hides the panel, and reconnects when it is shown", () => {
    const { rerender } = render(
      <Activity mode="visible">
        <MeasurePanelDemo />
      </Activity>,
    );
    expect(FakeResizeObserver.instances).toHaveLength(1);

    // What Next does to a page you navigate away from.
    rerender(
      <Activity mode="hidden">
        <MeasurePanelDemo />
      </Activity>,
    );
    expect(FakeResizeObserver.instances[0].disconnected).toBe(true);

    rerender(
      <Activity mode="visible">
        <MeasurePanelDemo />
      </Activity>,
    );
    expect(FakeResizeObserver.instances).toHaveLength(2);
    expect(FakeResizeObserver.instances[1].disconnected).toBe(false);
  });
});
