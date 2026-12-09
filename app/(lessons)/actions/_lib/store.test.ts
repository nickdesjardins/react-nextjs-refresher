// @vitest-environment node
import { describe, expect, it, vi } from "vitest";
import { hasReplyFrom, insertRsvp } from "./store";

// Only the cached reads call these, and this test doesn't use them.
vi.mock("next/cache", () => ({ cacheLife: vi.fn(), cacheTag: vi.fn(), io: vi.fn() }));

describe("hasReplyFrom (the RSVP check only the server can make)", () => {
  it("still rejects ada@example.com after the capped list has dropped the seeded reply", () => {
    // The list keeps the newest 12 replies, so 12 new ones push both seeds out.
    for (let i = 0; i < 12; i++) {
      insertRsvp({ name: `Guest ${i}`, email: `guest${i}@example.com`, seats: 1 });
    }

    expect(hasReplyFrom("ADA@example.com")).toBe(true);
    expect(hasReplyFrom("guest11@example.com")).toBe(true);
    expect(hasReplyFrom("new@example.com")).toBe(false);
  });
});
