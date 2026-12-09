import { describe, expect, it } from "vitest";
import { MESSAGE_LIMITS, addPendingMessage, isMessageId, validateMessageText, type ThreadMessage } from "./message-types";

const saved: ThreadMessage[] = [{ id: "m-1", author: "Lin", text: "Hi" }];
const pending: ThreadMessage = {
  id: "7f1c2a9e-3b4d-4e5f-8a6b-1c2d3e4f5a6b",
  author: "Visitor",
  text: "Hello",
  sending: true,
};

describe("addPendingMessage (the useOptimistic reducer)", () => {
  it("adds the pending message after the saved ones without changing the input", () => {
    expect(addPendingMessage(saved, pending)).toEqual([...saved, pending]);
    expect(saved).toHaveLength(1);
  });

  it("skips a message the server list already contains", () => {
    // Fresh server data arrived before the Action ended: the saved copy wins.
    const fresh = [...saved, { id: pending.id, author: "Visitor", text: "Hello" }];
    expect(addPendingMessage(fresh, pending)).toBe(fresh);
  });
});

describe("message validation", () => {
  it("rejects empty or overlong text and ids that aren't UUIDs", () => {
    expect(validateMessageText("Hello")).toBeNull();
    expect(validateMessageText("")).toMatch(/Write a message/);
    expect(validateMessageText("x".repeat(MESSAGE_LIMITS.text + 1))).toMatch(/characters/);

    expect(isMessageId(pending.id)).toBe(true);
    expect(isMessageId("m-1")).toBe(false);
    expect(isMessageId(42)).toBe(false);
  });
});
