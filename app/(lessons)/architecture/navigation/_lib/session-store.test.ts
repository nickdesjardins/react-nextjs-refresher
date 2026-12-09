import { afterEach, describe, expect, it, vi } from "vitest";
import { formatClock, getDocumentLoadedAt, getVisits, recordVisit, resetVisits, subscribeToVisits } from "./session-store";

describe("session store", () => {
  afterEach(() => {
    resetVisits();
  });

  it("appends visits, counts a page shown twice in a row once, and notifies subscribers", () => {
    const listener = vi.fn();
    const unsubscribe = subscribeToVisits(listener);

    recordVisit("Navigation lessons");
    recordVisit("Navigation lessons"); // Strict Mode's second effect run
    recordVisit("Inbox tab");
    recordVisit("Navigation lessons");

    expect(getVisits().map((visit) => visit.label)).toEqual(["Navigation lessons", "Inbox tab", "Navigation lessons"]);
    expect(listener).toHaveBeenCalledTimes(3);
    unsubscribe();
  });

  it("keeps only the 12 most recent visits", () => {
    for (let i = 1; i <= 15; i++) recordVisit(`Page ${i}`);
    const labels = getVisits().map((visit) => visit.label);
    expect(labels).toHaveLength(12);
    expect(labels[0]).toBe("Page 4");
    expect(labels.at(-1)).toBe("Page 15");
  });

  it("formats the document load time as hours, minutes and seconds, and caches it", () => {
    expect(formatClock(Date.UTC(2026, 0, 1, 9, 5, 7))).toMatch(/^\d{2}:\d{2}:\d{2}$/);
    const first = getDocumentLoadedAt();
    expect(first).toMatch(/^\d{2}:\d{2}:\d{2}$/);
    expect(getDocumentLoadedAt()).toBe(first);
  });
});
