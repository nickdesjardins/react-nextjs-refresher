import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createChatServer } from "./chat-connection";

describe("createChatServer", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("connects after the latency, calls onConnected, and counts open connections", () => {
    const log = vi.fn();
    const server = createChatServer({ log, latencyMs: 500 });
    const onCountChange = vi.fn();
    server.subscribe(onCountChange);

    const connection = server.createConnection("travel");
    const onConnected = vi.fn();
    connection.onConnected(onConnected);
    connection.connect();

    expect(server.getOpenConnections()).toBe(1);
    expect(log).toHaveBeenLastCalledWith("Connecting to “travel”…", "mount");
    expect(onConnected).not.toHaveBeenCalled();

    vi.advanceTimersByTime(500);
    expect(onConnected).toHaveBeenCalledTimes(1);
    expect(log).toHaveBeenLastCalledWith("Connected to “travel”", "success");

    connection.disconnect();
    expect(server.getOpenConnections()).toBe(0);
    expect(log).toHaveBeenLastCalledWith("Disconnected from “travel”", "cleanup");
    expect(onCountChange).toHaveBeenCalledTimes(2);

    // Single-use, like a WebSocket: reconnecting means a new connection.
    expect(() => connection.connect()).toThrow(/already used/);
  });

  it("cancels a pending connection on disconnect, so onConnected never runs", () => {
    const log = vi.fn();
    const server = createChatServer({ log, latencyMs: 500 });
    const connection = server.createConnection("music");
    const onConnected = vi.fn();
    connection.onConnected(onConnected);

    connection.connect();
    connection.disconnect();
    connection.disconnect(); // a second disconnect is a no-op
    vi.advanceTimersByTime(1000);

    expect(onConnected).not.toHaveBeenCalled();
    expect(server.getOpenConnections()).toBe(0);
    expect(log.mock.calls.map(([message]) => message)).toEqual([
      "Connecting to “music”…",
      "Disconnected from “music” before it finished connecting",
    ]);
  });
});
