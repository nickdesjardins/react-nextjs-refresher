import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createUserApi, RESPONSE_MS } from "./users";

describe("createUserApi", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("answers out of order and counts pending requests until each one answers", async () => {
    // The race needs a slow first pick and a fast second pick.
    expect(RESPONSE_MS.ada).toBeGreaterThan(RESPONSE_MS.grace);

    const api = createUserApi({ log: vi.fn() });
    const arrived: string[] = [];
    const ada = api.fetchUser("ada").then((user) => arrived.push(user.name));
    const grace = api.fetchUser("grace").then((user) => arrived.push(user.name));
    expect(api.getPendingCount()).toBe(2);

    await vi.advanceTimersByTimeAsync(RESPONSE_MS.grace);
    expect(arrived).toEqual(["Grace Liu"]);
    expect(api.getPendingCount()).toBe(1);

    await vi.advanceTimersByTimeAsync(RESPONSE_MS.ada);
    await Promise.all([ada, grace]);
    expect(arrived).toEqual(["Grace Liu", "Ada Park"]);
    expect(api.getPendingCount()).toBe(0);
  });
});
