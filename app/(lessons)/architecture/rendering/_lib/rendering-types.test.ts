import { describe, expect, it } from "vitest";
import { SNAPSHOT_TAG, STREAM_PANELS, formatDelay, utcTime } from "./rendering-types";

describe("utcTime", () => {
  it("keeps the time of day of an ISO timestamp, with milliseconds", () => {
    expect(utcTime("2026-12-09T08:05:03.042Z")).toBe("08:05:03.042 UTC");
  });

  it("returns anything that isn't an ISO timestamp unchanged", () => {
    expect(utcTime("yesterday")).toBe("yesterday");
  });
});

describe("formatDelay", () => {
  it("uses milliseconds under a second and seconds above", () => {
    expect(formatDelay(500)).toBe("500 ms");
    expect(formatDelay(1500)).toBe("1.5 s");
    expect(formatDelay(2500)).toBe("2.5 s");
  });
});

describe("STREAM_PANELS", () => {
  it("lists the panels fast to slow, as the streaming lesson describes them", () => {
    expect(STREAM_PANELS.map((panel) => panel.label)).toEqual(["Fast query", "Medium query", "Slow query"]);
    expect(new Set(STREAM_PANELS.map((panel) => panel.id)).size).toBe(STREAM_PANELS.length);
  });

  it("spaces the delays further apart than React's ~300 ms reveal batching", () => {
    // Closer delays could be revealed together, and the order would be lost.
    for (let i = 1; i < STREAM_PANELS.length; i++) {
      expect(STREAM_PANELS[i].delayMs - STREAM_PANELS[i - 1].delayMs).toBeGreaterThan(300);
    }
  });
});

describe("SNAPSHOT_TAG", () => {
  it("matches the tag the caching lesson prints", () => {
    expect(SNAPSHOT_TAG).toBe("rendering:snapshot");
  });
});
